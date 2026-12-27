"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

const NAV_START_EVENT = "apcs:nav-start";

export function emitNavigationStart(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(NAV_START_EVENT));
}

function NavigationProgressInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();

  const [navigating, setNavigating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showPill, setShowPill] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const pendingAnchorRef = useRef<HTMLAnchorElement | null>(null);
  const progressTimerRef = useRef<number | null>(null);
  const pillTimerRef = useRef<number | null>(null);
  const elapsedTimerRef = useRef<number | null>(null);
  const doneTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);
  const activeRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (progressTimerRef.current !== null) {
      window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    if (pillTimerRef.current !== null) {
      window.clearTimeout(pillTimerRef.current);
      pillTimerRef.current = null;
    }
    if (elapsedTimerRef.current !== null) {
      window.clearInterval(elapsedTimerRef.current);
      elapsedTimerRef.current = null;
    }
    if (doneTimerRef.current !== null) {
      window.clearTimeout(doneTimerRef.current);
      doneTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const clearPendingDom = useCallback(() => {
    if (pendingAnchorRef.current) {
      pendingAnchorRef.current.removeAttribute("data-nav-pending");
      pendingAnchorRef.current = null;
    }
    delete document.documentElement.dataset.navigating;
  }, []);

  const finishNavigation = useCallback(() => {
    clearTimers();
    clearPendingDom();
    if (!activeRef.current) {
      setNavigating(false);
      setShowPill(false);
      setProgress(0);
      setElapsedSec(0);
      return;
    }
    activeRef.current = false;
    setShowPill(false);
    setProgress(100);
    setElapsedSec(0);
    doneTimerRef.current = window.setTimeout(() => {
      setNavigating(false);
      setProgress(0);
      doneTimerRef.current = null;
    }, 160);
  }, [clearPendingDom, clearTimers]);

  const startNavigation = useCallback(
    (anchor?: HTMLAnchorElement | null) => {
      clearTimers();
      if (pendingAnchorRef.current && pendingAnchorRef.current !== anchor) {
        pendingAnchorRef.current.removeAttribute("data-nav-pending");
      }
      if (anchor) {
        anchor.setAttribute("data-nav-pending", "true");
        pendingAnchorRef.current = anchor;
      }
      activeRef.current = true;
      document.documentElement.dataset.navigating = "true";
      setNavigating(true);
      setProgress(18);
      setElapsedSec(0);
      setShowPill(false);

      pillTimerRef.current = window.setTimeout(() => {
        if (activeRef.current) setShowPill(true);
      }, 120);

      progressTimerRef.current = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 88) return prev;
          const step = prev < 45 ? 12 : prev < 70 ? 7 : 4;
          return Math.min(88, prev + step);
        });
      }, 220);

      elapsedTimerRef.current = window.setInterval(() => {
        setElapsedSec((prev) => prev + 1);
      }, 1000);

      safetyTimerRef.current = window.setTimeout(() => {
        finishNavigation();
      }, 15000);
    },
    [clearTimers, finishNavigation]
  );

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return;
      const tgt = anchor.getAttribute("target");
      if (tgt && tgt !== "_self") return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref) return;
      if (
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("javascript:")
      ) {
        return;
      }

      let nextUrl: URL;
      let curUrl: URL;
      try {
        curUrl = new URL(window.location.href);
        nextUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (nextUrl.origin !== curUrl.origin) return;
      if (
        nextUrl.pathname === curUrl.pathname &&
        nextUrl.search === curUrl.search
      ) {
        return;
      }

      startNavigation(anchor);
    }

    function onNavEvent() {
      startNavigation(null);
    }

    function onPopState() {
      startNavigation(null);
    }

    document.addEventListener("click", onClick, true);
    window.addEventListener(NAV_START_EVENT, onNavEvent);
    window.addEventListener("popstate", onPopState);

    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(NAV_START_EVENT, onNavEvent);
      window.removeEventListener("popstate", onPopState);
      clearTimers();
      clearPendingDom();
    };
  }, [clearPendingDom, clearTimers, startNavigation]);

  useEffect(() => {
    finishNavigation();
  }, [pathname, searchKey, finishNavigation]);

  if (!navigating && progress === 0) return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed top-0 inset-x-0 z-[120] h-[3px] pointer-events-none"
      >
        <div
          className="h-full transition-[width,opacity] duration-200 ease-out"
          style={{
            width: `${progress}%`,
            opacity: progress === 100 ? 0.9 : 1,
            background: "linear-gradient(90deg, #14B8C4 0%, #1E5BFF 55%, #E21D2D 100%)",
            boxShadow: "0 0 10px rgba(20, 184, 196, 0.75)",
          }}
        />
      </div>

      {showPill && (
        <div
          role="status"
          aria-live="polite"
          style={{
            backgroundColor: "#0B1230",
            color: "#FFFFFF",
            borderColor: "rgba(255, 255, 255, 0.28)",
          }}
          className="fixed top-[60px] left-1/2 -translate-x-1/2 z-[120] pointer-events-none inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold shadow-lg"
        >
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#14B8C4]" />
          <span className="whitespace-nowrap">
            正在載入頁面…{elapsedSec >= 2 ? `（${elapsedSec}s）` : ""}
          </span>
        </div>
      )}
    </>
  );
}

export function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressInner />
    </Suspense>
  );
}
