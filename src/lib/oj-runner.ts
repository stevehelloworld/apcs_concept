import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Sandbox, Snapshot } from "@vercel/sandbox";
import { getDb } from "./db";
import type {
  OjCaseResult,
  OjLanguage,
  OjSubtaskResult,
  OjTestCaseRecord,
  OjVerdict,
} from "./types";

export type OjRunnerMode = "vercel-sandbox" | "local-subprocess";

export const OJ_MAX_CODE_BYTES = 65536;
export const OJ_MAX_STDIN_BYTES = 65536;
const OJ_PREVIEW_LIMIT = 500;
const OJ_CPP_SNAPSHOT_SANDBOX_NAME = "apcs-oj-cpp-base";
const OJ_CPP_SNAPSHOT_META_KEY = "cpp_snapshot_id";
const OJ_RESULT_START = "<<<OJ_RESULT_START>>>";
const OJ_RESULT_END = "<<<OJ_RESULT_END>>>";

export interface OjExecCaseInput {
  id: number;
  stdin: string;
  timeLimitMs: number;
  memoryLimitMb: number;
}

export interface OjExecCaseOutput {
  id: number;
  status: "OK" | "TLE" | "MLE" | "RE" | "SE";
  exitCode: number | null;
  stdout: string;
  stderr: string;
  runtimeMs: number;
  memoryKb: number;
}

export interface OjExecBatchResult {
  compileError: string;
  systemError?: string;
  cases: OjExecCaseOutput[];
  runnerMode: OjRunnerMode;
}

declare global {
  // eslint-disable-next-line no-var
  var __apcsOjCooldownMap: Map<string, number> | undefined;
  // eslint-disable-next-line no-var
  var __apcsOjCppSnapshotCache: string | undefined;
}

export function getOjRunnerMode(): OjRunnerMode {
  if (process.env.OJ_RUNNER === "local") return "local-subprocess";
  if (
    !process.env.VERCEL &&
    !process.env.VERCEL_OIDC_TOKEN &&
    !process.env.VERCEL_TOKEN
  ) {
    return "local-subprocess";
  }
  return "vercel-sandbox";
}

export function checkOjCooldown(key: string, cooldownMs = 1200): number {
  if (!global.__apcsOjCooldownMap) {
    global.__apcsOjCooldownMap = new Map();
  }
  const map = global.__apcsOjCooldownMap;
  const now = Date.now();
  const prev = map.get(key) ?? 0;
  if (now - prev < cooldownMs) {
    return cooldownMs - (now - prev);
  }
  map.set(key, now);
  if (map.size > 500) {
    for (const [k, t] of map.entries()) {
      if (now - t > 60_000) map.delete(k);
    }
  }
  return 0;
}

export function normalizeLines(raw: string): string[] {
  const lines = raw
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/g, ""));
  while (lines.length > 0 && lines[lines.length - 1] === "") {
    lines.pop();
  }
  return lines;
}

export function compareOutputs(actual: string, expected: string): boolean {
  const a = normalizeLines(actual);
  const b = normalizeLines(expected);
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function truncatePreview(text: string, max = OJ_PREVIEW_LIMIT): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max)}\n…(已截斷)`;
}

export interface EvaluatedSubmission {
  verdict: OjVerdict;
  score: number;
  passedCases: number;
  totalCases: number;
  runtimeMs: number;
  memoryKb: number;
  compileOutput: string;
  subtasks: OjSubtaskResult[];
  caseResults: OjCaseResult[];
}

export function evaluateSubmission(
  testCases: OjTestCaseRecord[],
  execResult: OjExecBatchResult
): EvaluatedSubmission {
  const subtaskMap = new Map<
    number,
    { group: number; name: string; points: number; totalCases: number; passedCases: number }
  >();
  for (const tc of testCases) {
    const existing = subtaskMap.get(tc.subtask_group);
    if (!existing) {
      subtaskMap.set(tc.subtask_group, {
        group: tc.subtask_group,
        name: tc.subtask_name,
        points: tc.subtask_points,
        totalCases: 1,
        passedCases: 0,
      });
    } else {
      existing.totalCases += 1;
    }
  }

  if (execResult.systemError) {
    const subtasks: OjSubtaskResult[] = Array.from(subtaskMap.values())
      .sort((a, b) => a.group - b.group)
      .map((st) => ({
        ...st,
        earned: 0,
        passed: false,
      }));
    return {
      verdict: "SE",
      score: 0,
      passedCases: 0,
      totalCases: testCases.length,
      runtimeMs: 0,
      memoryKb: 0,
      compileOutput: truncatePreview(execResult.systemError, 2000),
      subtasks,
      caseResults: [],
    };
  }

  if (execResult.compileError) {
    const subtasks: OjSubtaskResult[] = Array.from(subtaskMap.values())
      .sort((a, b) => a.group - b.group)
      .map((st) => ({
        ...st,
        earned: 0,
        passed: false,
      }));
    return {
      verdict: "CE",
      score: 0,
      passedCases: 0,
      totalCases: testCases.length,
      runtimeMs: 0,
      memoryKb: 0,
      compileOutput: truncatePreview(execResult.compileError, 4000),
      subtasks,
      caseResults: [],
    };
  }

  const execById = new Map(execResult.cases.map((c) => [c.id, c]));
  let maxRuntimeMs = 0;
  let maxMemoryKb = 0;
  let passedCases = 0;
  let firstFailVerdict: OjVerdict | null = null;

  const caseResults: OjCaseResult[] = testCases.map((tc, idx) => {
    const out = execById.get(tc.id);
    let caseVerdict: OjVerdict = "SE";
    const runtimeMs = Math.max(0, Math.round(out?.runtimeMs ?? 0));
    const memoryKb = Math.max(0, Math.round(out?.memoryKb ?? 0));
    if (runtimeMs > maxRuntimeMs) maxRuntimeMs = runtimeMs;
    if (memoryKb > maxMemoryKb) maxMemoryKb = memoryKb;

    if (!out || out.status === "SE") {
      caseVerdict = "SE";
    } else if (out.status === "TLE") {
      caseVerdict = "TLE";
    } else if (out.status === "MLE") {
      caseVerdict = "MLE";
    } else if (out.status === "RE") {
      caseVerdict = "RE";
    } else if (compareOutputs(out.stdout, tc.expected_output)) {
      caseVerdict = "AC";
    } else {
      caseVerdict = "WA";
    }

    if (caseVerdict === "AC") {
      passedCases += 1;
      const st = subtaskMap.get(tc.subtask_group);
      if (st) st.passedCases += 1;
    } else if (!firstFailVerdict) {
      firstFailVerdict = caseVerdict;
    }

    // Security invariant: NEVER leak hidden test case stdin/expected/actual!
    if (tc.is_sample) {
      return {
        caseId: tc.id,
        caseIndex: idx + 1,
        subtaskGroup: tc.subtask_group,
        subtaskName: tc.subtask_name,
        isSample: true,
        verdict: caseVerdict,
        runtimeMs,
        memoryKb,
        stdinPreview: truncatePreview(tc.stdin_text),
        expectedPreview: truncatePreview(tc.expected_output),
        actualPreview: truncatePreview(out?.stdout ?? ""),
        stderrPreview: out?.stderr ? truncatePreview(out.stderr) : undefined,
      };
    }

    return {
      caseId: tc.id,
      caseIndex: idx + 1,
      subtaskGroup: tc.subtask_group,
      subtaskName: tc.subtask_name,
      isSample: false,
      verdict: caseVerdict,
      runtimeMs,
      memoryKb,
    };
  });

  const subtasks: OjSubtaskResult[] = Array.from(subtaskMap.values())
    .sort((a, b) => a.group - b.group)
    .map((st) => {
      const passed = st.totalCases > 0 && st.passedCases === st.totalCases;
      return {
        ...st,
        passed,
        earned: passed ? st.points : 0,
      };
    });

  const score = Math.min(
    100,
    subtasks.reduce((sum, st) => sum + st.earned, 0)
  );
  const allPassed = testCases.length > 0 && passedCases === testCases.length;

  let verdict: OjVerdict;
  if (allPassed) {
    verdict = "AC";
  } else if (score > 0) {
    verdict = "PA";
  } else {
    verdict = firstFailVerdict ?? "WA";
  }

  return {
    verdict,
    score: allPassed ? 100 : score,
    passedCases,
    totalCases: testCases.length,
    runtimeMs: maxRuntimeMs,
    memoryKb: maxMemoryKb,
    compileOutput: "",
    subtasks,
    caseResults,
  };
}

const JUDGE_DRIVER_PY = String.raw`import json
import math
import os
import pwd
import resource
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time

START_MARK = "<<<OJ_RESULT_START>>>"
END_MARK = "<<<OJ_RESULT_END>>>"
MAX_CAPTURE_BYTES = 262144


def emit(payload):
    sys.stdout.write("\n" + START_MARK + json.dumps(payload, ensure_ascii=False) + END_MARK + "\n")
    sys.stdout.flush()


def read_capped(path, limit=MAX_CAPTURE_BYTES):
    try:
        with open(path, "rb") as f:
            data = f.read(limit + 1)
        truncated = len(data) > limit
        text = data[:limit].decode("utf-8", errors="replace")
        if truncated:
            text += "\n...(輸出超過 256KB 已截斷)"
        return text
    except Exception:
        return ""


def main():
    if len(sys.argv) < 2:
        emit({"compileError": "", "systemError": "Missing input payload path", "cases": []})
        return

    src_inputs_path = sys.argv[1]
    is_root = os.geteuid() == 0
    is_darwin = sys.platform == "darwin"

    if is_root and not is_darwin:
        priv_dir = "/root/oj_private"
        os.makedirs(priv_dir, mode=0o700, exist_ok=True)
        os.chmod(priv_dir, 0o700)
        priv_inputs = os.path.join(priv_dir, "inputs.json")
        if os.path.abspath(src_inputs_path) != os.path.abspath(priv_inputs):
            shutil.copyfile(src_inputs_path, priv_inputs)
            os.chmod(priv_inputs, 0o600)
            try:
                os.unlink(src_inputs_path)
            except OSError:
                pass
        with open(priv_inputs, "r", encoding="utf-8") as f:
            payload = json.load(f)
        work_base = "/tmp/oj_exec"
        if os.path.exists(work_base):
            shutil.rmtree(work_base, ignore_errors=True)
        os.makedirs(work_base, mode=0o755, exist_ok=True)
        os.chmod(work_base, 0o755)
        bin_dir = os.path.join(work_base, "bin")
        run_dir = os.path.join(work_base, "run")
        os.makedirs(bin_dir, mode=0o755, exist_ok=True)
        os.makedirs(run_dir, mode=0o700, exist_ok=True)
        nobody = pwd.getpwnam("nobody")
        nobody_uid = nobody.pw_uid
        nobody_gid = nobody.pw_gid
        os.chown(run_dir, nobody_uid, nobody_gid)
        os.chmod(run_dir, 0o700)
    else:
        with open(src_inputs_path, "r", encoding="utf-8") as f:
            payload = json.load(f)
        work_base = tempfile.mkdtemp(prefix="oj_local_")
        bin_dir = os.path.join(work_base, "bin")
        run_dir = os.path.join(work_base, "run")
        os.makedirs(bin_dir, exist_ok=True)
        os.makedirs(run_dir, exist_ok=True)
        nobody_uid = None
        nobody_gid = None

    language = payload.get("language", "python")
    code = payload.get("code", "")
    cases = payload.get("cases", [])

    try:
        if language == "cpp":
            src_path = os.path.join(bin_dir, "main.cpp")
            exe_path = os.path.join(bin_dir, "main")
            with open(src_path, "w", encoding="utf-8") as f:
                f.write(code)
            try:
                comp = subprocess.run(
                    ["g++", "-O2", "-std=c++17", "-pipe", "-o", exe_path, src_path],
                    capture_output=True,
                    text=True,
                    timeout=15,
                    cwd=bin_dir,
                )
            except FileNotFoundError:
                emit({"compileError": "環境尚未安裝 g++ 編譯器", "cases": []})
                return
            except subprocess.TimeoutExpired:
                emit({"compileError": "編譯逾時（超過 15 秒）", "cases": []})
                return
            if comp.returncode != 0:
                emit({"compileError": (comp.stderr or comp.stdout or "C++ 編譯失敗")[:4000], "cases": []})
                return
            os.chmod(exe_path, 0o755)
            run_cmd = [exe_path]
        elif language == "python":
            py_path = os.path.join(bin_dir, "main.py")
            with open(py_path, "w", encoding="utf-8") as f:
                f.write(code)
            os.chmod(py_path, 0o644)
            comp = subprocess.run(
                [sys.executable, "-m", "py_compile", py_path],
                capture_output=True,
                text=True,
                timeout=8,
                cwd=bin_dir,
            )
            if comp.returncode != 0:
                emit({"compileError": (comp.stderr or comp.stdout or "Python 語法錯誤")[:4000], "cases": []})
                return
            run_cmd = [sys.executable, "-B", "-I", py_path]
        else:
            emit({"compileError": f"Unsupported language: {language}", "cases": []})
            return

        results = []
        for idx, case in enumerate(cases):
            cid = case.get("id", idx + 1)
            stdin_data = case.get("stdin", "")
            tl_ms = int(case.get("timeLimitMs", 1000) or 1000)
            mem_mb = int(case.get("memoryLimitMb", 256) or 256)
            timeout_s = min(max(tl_ms / 1000.0, 0.2), 5.0)
            cpu_limit = max(2, math.ceil(timeout_s) + 1)
            as_limit = max(mem_mb, 256) * 1024 * 1024
            fsize_limit = 16 * 1024 * 1024

            io_dir = tempfile.mkdtemp(prefix="oj_io_", dir=work_base)
            in_path = os.path.join(io_dir, "in.txt")
            out_path = os.path.join(io_dir, "out.txt")
            err_path = os.path.join(io_dir, "err.txt")
            with open(in_path, "w", encoding="utf-8") as f:
                f.write(stdin_data)
            with open(out_path, "wb"):
                pass
            with open(err_path, "wb"):
                pass

            if nobody_uid is not None and nobody_gid is not None:
                os.chmod(io_dir, 0o700)
                os.chown(io_dir, nobody_uid, nobody_gid)
                os.chown(in_path, nobody_uid, nobody_gid)
                os.chown(out_path, nobody_uid, nobody_gid)
                os.chown(err_path, nobody_uid, nobody_gid)

            def make_preexec():
                def _apply():
                    try:
                        resource.setrlimit(resource.RLIMIT_FSIZE, (fsize_limit, fsize_limit))
                    except Exception:
                        pass
                    try:
                        resource.setrlimit(resource.RLIMIT_CPU, (cpu_limit, cpu_limit))
                    except Exception:
                        pass
                    if language == "cpp" and not is_darwin:
                        try:
                            resource.setrlimit(resource.RLIMIT_AS, (as_limit, as_limit))
                        except Exception:
                            pass
                    if nobody_uid is not None and nobody_gid is not None:
                        os.setgroups([])
                        os.setgid(nobody_gid)
                        os.setuid(nobody_uid)
                return _apply

            timed_out = threading.Event()
            fin = open(in_path, "rb")
            fout = open(out_path, "wb")
            ferr = open(err_path, "wb")
            t0 = time.perf_counter()
            status_code = 0
            rusage = None
            try:
                proc = subprocess.Popen(
                    run_cmd,
                    stdin=fin,
                    stdout=fout,
                    stderr=ferr,
                    cwd=run_dir,
                    preexec_fn=make_preexec(),
                    close_fds=True,
                )

                def _kill():
                    timed_out.set()
                    try:
                        proc.kill()
                    except Exception:
                        pass

                timer = threading.Timer(timeout_s + 0.08, _kill)
                timer.daemon = True
                timer.start()
                try:
                    _, status_code, rusage = os.wait4(proc.pid, 0)
                finally:
                    timer.cancel()
                    # Ensure subprocess handle is reaped in Popen internals
                    try:
                        proc.returncode = os.waitstatus_to_exitcode(status_code)
                    except Exception:
                        proc.returncode = -1
            finally:
                fin.close()
                fout.close()
                ferr.close()

            elapsed_ms = (time.perf_counter() - t0) * 1000.0
            mem_kb = 0
            if rusage is not None:
                raw_rss = rusage.ru_maxrss
                mem_kb = int(raw_rss // 1024) if is_darwin else int(raw_rss)

            stdout_text = read_capped(out_path)
            stderr_text = read_capped(err_path)
            shutil.rmtree(io_dir, ignore_errors=True)

            exit_code = None
            sig_num = None
            if os.WIFEXITED(status_code):
                exit_code = os.WEXITSTATUS(status_code)
            elif os.WIFSIGNALED(status_code):
                sig_num = os.WTERMSIG(status_code)
                exit_code = -sig_num

            if timed_out.is_set() or sig_num == signal.SIGXCPU or elapsed_ms > (tl_ms + 120):
                case_status = "TLE"
            elif mem_mb > 0 and mem_kb > mem_mb * 1024:
                case_status = "MLE"
            elif sig_num is not None or (exit_code is not None and exit_code != 0):
                case_status = "RE"
            else:
                case_status = "OK"

            results.append({
                "id": cid,
                "status": case_status,
                "exitCode": exit_code,
                "stdout": stdout_text,
                "stderr": stderr_text[:4000],
                "runtimeMs": round(elapsed_ms, 2),
                "memoryKb": mem_kb,
            })

        emit({"compileError": "", "cases": results})
    except Exception as exc:
        emit({"compileError": "", "systemError": str(exc), "cases": []})
    finally:
        shutil.rmtree(work_base, ignore_errors=True)


if __name__ == "__main__":
    main()
`;

function parseDriverStdout(stdout: string, stderr: string, runnerMode: OjRunnerMode): OjExecBatchResult {
  const sIdx = stdout.indexOf(OJ_RESULT_START);
  const eIdx = stdout.indexOf(OJ_RESULT_END);
  if (sIdx === -1 || eIdx === -1 || eIdx <= sIdx) {
    return {
      compileError: "",
      systemError: `判題引擎回傳格式異常${stderr ? `: ${stderr.slice(0, 400)}` : ""}`,
      cases: [],
      runnerMode,
    };
  }
  const rawJson = stdout.slice(sIdx + OJ_RESULT_START.length, eIdx).trim();
  try {
    const parsed = JSON.parse(rawJson) as {
      compileError?: string;
      systemError?: string;
      cases?: OjExecCaseOutput[];
    };
    return {
      compileError: parsed.compileError ?? "",
      systemError: parsed.systemError,
      cases: Array.isArray(parsed.cases) ? parsed.cases : [],
      runnerMode,
    };
  } catch (err) {
    return {
      compileError: "",
      systemError: `無法解析判題結果：${err instanceof Error ? err.message : String(err)}`,
      cases: [],
      runnerMode,
    };
  }
}

async function runViaLocalSubprocess(
  language: OjLanguage,
  code: string,
  cases: OjExecCaseInput[]
): Promise<OjExecBatchResult> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "apcs-oj-"));
  const driverPath = path.join(tmpDir, "judge_driver.py");
  const inputsPath = path.join(tmpDir, "inputs.json");
  fs.writeFileSync(driverPath, JUDGE_DRIVER_PY, "utf8");
  fs.writeFileSync(inputsPath, JSON.stringify({ language, code, cases }), "utf8");

  try {
    const { stdout, stderr } = await new Promise<{ stdout: string; stderr: string }>(
      (resolve, reject) => {
        const proc = spawn("python3", [driverPath, inputsPath], {
          stdio: ["ignore", "pipe", "pipe"],
        });
        let out = "";
        let err = "";
        const timer = setTimeout(() => {
          proc.kill("SIGKILL");
          reject(new Error("本機判題總執行時間逾時（超過 45 秒）"));
        }, 45_000);
        proc.stdout.on("data", (chunk: Buffer) => {
          out += chunk.toString("utf8");
        });
        proc.stderr.on("data", (chunk: Buffer) => {
          err += chunk.toString("utf8");
        });
        proc.on("error", (e) => {
          clearTimeout(timer);
          reject(e);
        });
        proc.on("close", () => {
          clearTimeout(timer);
          resolve({ stdout: out, stderr: err });
        });
      }
    );
    return parseDriverStdout(stdout, stderr, "local-subprocess");
  } catch (err) {
    return {
      compileError: "",
      systemError: err instanceof Error ? err.message : "本機判題執行失敗",
      cases: [],
      runnerMode: "local-subprocess",
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function saveCppSnapshotId(snapshotId: string): Promise<void> {
  global.__apcsOjCppSnapshotCache = snapshotId;
  const db = await getDb();
  const existing = await db.queryOne<{ id: number }>(
    "SELECT id FROM oj_runner_meta WHERE meta_key = ?",
    [OJ_CPP_SNAPSHOT_META_KEY]
  );
  if (existing) {
    await db.run(
      "UPDATE oj_runner_meta SET meta_value = ?, updated_at = datetime('now') WHERE meta_key = ?",
      [snapshotId, OJ_CPP_SNAPSHOT_META_KEY]
    );
  } else {
    await db.run(
      "INSERT INTO oj_runner_meta (meta_key, meta_value) VALUES (?, ?)",
      [OJ_CPP_SNAPSHOT_META_KEY, snapshotId]
    );
  }
}

async function getOrCreateCppSnapshotId(forceRefresh = false): Promise<string> {
  if (!forceRefresh && global.__apcsOjCppSnapshotCache) {
    return global.__apcsOjCppSnapshotCache;
  }

  const db = await getDb();
  if (!forceRefresh) {
    const row = await db.queryOne<{ meta_value: string }>(
      "SELECT meta_value FROM oj_runner_meta WHERE meta_key = ?",
      [OJ_CPP_SNAPSHOT_META_KEY]
    );
    if (row?.meta_value) {
      global.__apcsOjCppSnapshotCache = String(row.meta_value);
      return String(row.meta_value);
    }

    try {
      const listRes = await Snapshot.list({ name: OJ_CPP_SNAPSHOT_SANDBOX_NAME, limit: 1 });
      const snaps = await listRes.toArray();
      const first = snaps[0];
      if (first && first.status === "created") {
        await saveCppSnapshotId(first.id);
        return first.id;
      }
    } catch {
      // Fall through to build fresh snapshot
    }
  }

  const setupSandbox = await Sandbox.create({
    name: OJ_CPP_SNAPSHOT_SANDBOX_NAME,
    resources: { vcpus: 2 },
    timeout: 180_000,
    networkPolicy: "allow-all",
    persistent: true,
  });

  try {
    const checkGpp = await setupSandbox.runCommand("bash", ["-c", "command -v g++"]);
    if (checkGpp.exitCode !== 0) {
      const upd = await setupSandbox.runCommand({
        cmd: "apt-get",
        args: ["update"],
        sudo: true,
      });
      if (upd.exitCode !== 0) {
        throw new Error(`apt-get update failed: ${await upd.stderr()}`);
      }
      const inst = await setupSandbox.runCommand({
        cmd: "apt-get",
        args: ["install", "-y", "--no-install-recommends", "g++"],
        sudo: true,
      });
      if (inst.exitCode !== 0) {
        throw new Error(`apt-get install g++ failed: ${await inst.stderr()}`);
      }
    }
    const snap = await setupSandbox.snapshot({ expiration: 30 * 86400 * 1000 });
    await saveCppSnapshotId(snap.snapshotId);
    return snap.snapshotId;
  } catch (err) {
    await setupSandbox.stop().catch(() => {});
    throw err;
  }
}

async function runViaVercelSandbox(
  language: OjLanguage,
  code: string,
  cases: OjExecCaseInput[]
): Promise<OjExecBatchResult> {
  const createSandbox = async (forceRefreshSnapshot = false) => {
    if (language === "cpp") {
      const snapshotId = await getOrCreateCppSnapshotId(forceRefreshSnapshot);
      return Sandbox.create({
        source: { type: "snapshot", snapshotId },
        resources: { vcpus: 2 },
        timeout: 60_000,
        networkPolicy: "deny-all",
        persistent: false,
      });
    }
    return Sandbox.create({
      resources: { vcpus: 2 },
      timeout: 60_000,
      networkPolicy: "deny-all",
      persistent: false,
    });
  };

  let sandbox: Sandbox | null = null;
  try {
    try {
      sandbox = await createSandbox(false);
    } catch (firstErr) {
      if (language === "cpp") {
        global.__apcsOjCppSnapshotCache = undefined;
        sandbox = await createSandbox(true);
      } else {
        throw firstErr;
      }
    }

    const workDir = "/tmp/apcs_oj_stage";
    await sandbox.runCommand("mkdir", ["-p", workDir]);
    await sandbox.writeFiles([
      {
        path: `${workDir}/judge_driver.py`,
        content: Buffer.from(JUDGE_DRIVER_PY, "utf8"),
      },
      {
        path: `${workDir}/inputs.json`,
        content: Buffer.from(JSON.stringify({ language, code, cases }), "utf8"),
      },
    ]);

    const res = await sandbox.runCommand({
      cmd: "python3",
      args: [`${workDir}/judge_driver.py`, `${workDir}/inputs.json`],
      sudo: true,
    });
    const stdout = await res.stdout();
    const stderr = await res.stderr();
    return parseDriverStdout(stdout, stderr, "vercel-sandbox");
  } catch (err) {
    return {
      compileError: "",
      systemError: `Vercel Sandbox 執行失敗：${err instanceof Error ? err.message : String(err)}`,
      cases: [],
      runnerMode: "vercel-sandbox",
    };
  } finally {
    if (sandbox) {
      await sandbox.stop().catch(() => {});
    }
  }
}

export async function runCodeInJudge(params: {
  language: OjLanguage;
  code: string;
  cases: OjExecCaseInput[];
}): Promise<OjExecBatchResult> {
  const mode = getOjRunnerMode();
  if (mode === "local-subprocess") {
    return runViaLocalSubprocess(params.language, params.code, params.cases);
  }
  return runViaVercelSandbox(params.language, params.code, params.cases);
}
