import { Loader2 } from "lucide-react";

export default function TopicFilmLoading() {
  return (
    <div className="film-paper min-h-[calc(100vh-52px)] w-full flex flex-col justify-between">
      <div className="border-b border-[#1C1917]/15 px-3 sm:px-6 py-3">
        <div className="mx-auto max-w-[1280px] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="h-4 w-40 rounded bg-[#1C1917]/12 animate-pulse" />
            <div className="h-6 w-24 rounded bg-[#1C1917]/12 animate-pulse" />
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: 7 }, (_, i) => (
              <div
                key={i}
                className="h-1.5 flex-1 rounded-full bg-[#1C1917]/12 animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-4 px-4 py-12">
        <Loader2 className="h-9 w-9 animate-spin text-[#B43B2B]" />
        <p className="font-film-serif text-lg sm:text-xl font-bold text-[#1C1917]">
          正在開啟互動教學影片…
        </p>
      </div>

      <div className="border-t border-[#1C1917]/15 bg-[#F2ECE1]/70 px-3 sm:px-6 py-4">
        <div className="mx-auto max-w-[1180px] flex items-center justify-between">
          <div className="h-8 w-20 rounded bg-[#1C1917]/10" />
          <div className="h-5 w-48 rounded bg-[#1C1917]/10" />
          <div className="h-8 w-20 rounded bg-[#1C1917]/10" />
        </div>
      </div>
    </div>
  );
}
