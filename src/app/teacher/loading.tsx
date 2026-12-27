import { Loader2 } from "lucide-react";

export default function TeacherLoading() {
  return (
    <div className="mx-auto max-w-[1320px] py-12 flex items-center justify-center">
      <div className="rail-frame w-full max-w-sm p-6 text-center space-y-4">
        <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#22B14C]" />
        <div className="space-y-1">
          <p className="text-sm font-black text-white">正在載入教師後台資料…</p>
          <p className="font-code text-xs text-[#7E91B8]">同步班級與評測紀錄中</p>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div className="oj-loading-bar h-full rounded-full bg-[#22B14C]" />
        </div>
      </div>
    </div>
  );
}
