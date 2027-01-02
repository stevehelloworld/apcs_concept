import type { ReactNode } from "react";

const PY_KEYWORDS = new Set([
  "def",
  "class",
  "if",
  "elif",
  "else",
  "for",
  "while",
  "in",
  "not",
  "and",
  "or",
  "return",
  "import",
  "from",
  "as",
  "pass",
  "break",
  "continue",
  "try",
  "except",
  "finally",
  "with",
  "lambda",
  "yield",
  "global",
  "nonlocal",
  "True",
  "False",
  "None",
  "is",
  "del",
  "raise",
  "assert",
]);

const PY_BUILTINS = new Set([
  "print",
  "input",
  "int",
  "str",
  "float",
  "bool",
  "list",
  "dict",
  "set",
  "tuple",
  "len",
  "range",
  "map",
  "filter",
  "sorted",
  "reversed",
  "min",
  "max",
  "sum",
  "abs",
  "round",
  "enumerate",
  "zip",
  "ord",
  "chr",
  "open",
  "type",
  "isinstance",
  "any",
  "all",
]);

const CPP_KEYWORDS = new Set([
  "int",
  "long",
  "short",
  "char",
  "bool",
  "float",
  "double",
  "void",
  "auto",
  "const",
  "static",
  "unsigned",
  "signed",
  "struct",
  "class",
  "public",
  "private",
  "protected",
  "namespace",
  "using",
  "return",
  "if",
  "else",
  "for",
  "while",
  "do",
  "switch",
  "case",
  "default",
  "break",
  "continue",
  "true",
  "false",
  "nullptr",
  "new",
  "delete",
  "sizeof",
  "typedef",
  "template",
  "typename",
  "inline",
  "constexpr",
]);

/** Official Linux Python IDLE Classic syntax coloring (pure React nodes) */
export function highlightPythonIdle(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  const regex =
    /("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#[^\n]*|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

  let lastIndex = 0;
  let prevKeyword = "";
  let key = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(code)) !== null) {
    const start = match.index;
    const tok = match[0];

    if (start > lastIndex) {
      const gap = code.slice(lastIndex, start);
      if (gap.includes("\n") || gap.trim().length > 0) {
        if (!/^\s+$/.test(gap)) {
          prevKeyword = "";
        }
      }
      out.push(
        <span key={key++} style={{ color: "#000000" }}>
          {gap}
        </span>
      );
    }

    if (tok.startsWith("#")) {
      out.push(
        <span key={key++} style={{ color: "#DD0000" }}>
          {tok}
        </span>
      );
      prevKeyword = "";
    } else if (tok.startsWith('"') || tok.startsWith("'")) {
      out.push(
        <span key={key++} style={{ color: "#00AA00" }}>
          {tok}
        </span>
      );
      prevKeyword = "";
    } else if (prevKeyword === "def" || prevKeyword === "class") {
      out.push(
        <span key={key++} style={{ color: "#0000FF" }}>
          {tok}
        </span>
      );
      prevKeyword = "";
    } else if (PY_KEYWORDS.has(tok)) {
      out.push(
        <span key={key++} style={{ color: "#FF7700" }}>
          {tok}
        </span>
      );
      prevKeyword = tok;
    } else if (PY_BUILTINS.has(tok)) {
      out.push(
        <span key={key++} style={{ color: "#900090" }}>
          {tok}
        </span>
      );
      prevKeyword = "";
    } else {
      out.push(
        <span key={key++} style={{ color: "#000000" }}>
          {tok}
        </span>
      );
      prevKeyword = "";
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < code.length) {
    out.push(
      <span key={key++} style={{ color: "#000000" }}>
        {code.slice(lastIndex)}
      </span>
    );
  }

  return out;
}

/** Official Linux Code::Blocks 20.03 Scintilla default C/C++ coloring */
export function highlightCppCodeBlocks(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  const regex =
    /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|^[ \t]*#[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b\d+(?:\.\d+)?[uUlLfF]*\b|\b[A-Za-z_][A-Za-z0-9_]*\b|[{}()[\];,<>=+\-*/%&|!:]+)/gm;

  let lastIndex = 0;
  let key = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(code)) !== null) {
    const start = match.index;
    const tok = match[0];

    if (start > lastIndex) {
      out.push(
        <span key={key++} style={{ color: "#000000" }}>
          {code.slice(lastIndex, start)}
        </span>
      );
    }

    if (tok.startsWith("//") || tok.startsWith("/*")) {
      out.push(
        <span key={key++} style={{ color: "#808080" }}>
          {tok}
        </span>
      );
    } else if (/^[ \t]*#/.test(tok)) {
      out.push(
        <span key={key++} style={{ color: "#008000" }}>
          {tok}
        </span>
      );
    } else if (tok.startsWith('"') || tok.startsWith("'")) {
      out.push(
        <span key={key++} style={{ color: "#0000FF" }}>
          {tok}
        </span>
      );
    } else if (/^\d/.test(tok)) {
      out.push(
        <span key={key++} style={{ color: "#FF00FF" }}>
          {tok}
        </span>
      );
    } else if (CPP_KEYWORDS.has(tok)) {
      out.push(
        <span key={key++} style={{ color: "#000080", fontWeight: 700 }}>
          {tok}
        </span>
      );
    } else if (/^[{}()[\];,<>=+\-*/%&|!:]+$/.test(tok)) {
      out.push(
        <span key={key++} style={{ color: "#A00000" }}>
          {tok}
        </span>
      );
    } else {
      out.push(
        <span key={key++} style={{ color: "#000000" }}>
          {tok}
        </span>
      );
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < code.length) {
    out.push(
      <span key={key++} style={{ color: "#000000" }}>
        {code.slice(lastIndex)}
      </span>
    );
  }

  return out;
}
