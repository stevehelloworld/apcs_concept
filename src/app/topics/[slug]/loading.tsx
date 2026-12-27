import { Loader2 } from "lucide-react";

export default function TopicDetailLoading() {
  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-5 py-14 flex items-center justify-center">
      <div className="rail-frame w-full max-w-sm p-6 text-center space-y-4">
        <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#14B8C4]" />
        <div className="space-y-1">
          <p className="text-sm font-black text-white">正在開啟互動觀念課…</p>
          <p className="font-code text-xs text-[#7E91B8]">準備程式碼追蹤與練習元件</p>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div className="oj-loading-bar h-full rounded-full bg-[#14B8C4]" />
        </div>
      </div>
    </div>
  );
}
