import { Loader2 } from "lucide-react";

export default function OjProblemLoading() {
  return (
    <div className="mx-auto max-w-[1520px] px-4 py-16 sm:px-6 flex items-center justify-center">
      <div className="rail-frame w-full max-w-sm p-6 text-center space-y-4">
        <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#14B8C4]" />
        <div className="space-y-1">
          <p className="text-sm font-black text-white">正在載入實作題目…</p>
          <p className="font-code text-xs text-[#7E91B8]">準備題敘、範例與編輯器</p>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div className="oj-loading-bar h-full rounded-full bg-[#14B8C4]" />
        </div>
      </div>
    </div>
  );
}
