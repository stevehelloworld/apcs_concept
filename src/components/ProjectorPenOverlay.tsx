"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Eraser, Highlighter, PenTool, Undo2, X } from "lucide-react";

interface Stroke {
  color: string;
  width: number;
  alpha: number;
  points: Array<{ x: number; y: number }>;
}

interface ProjectorPenOverlayProps {
  open: boolean;
  onClose: () => void;
  themeMode: "dark" | "bright";
}

export function ProjectorPenOverlay({
  open,
  onClose,
  themeMode,
}: ProjectorPenOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const activeStrokeRef = useRef<Stroke | null>(null);

  const [strokeCount, setStrokeCount] = useState(0);
  const [brushMode, setBrushMode] = useState<"pen" | "highlighter">("pen");
  const [inkHex, setInkHex] = useState<string>("#E21D2D");

  const contrastInk = themeMode === "bright" ? "#0B1230" : "#FFFFFF";
  const swatches = [
    { label: "紅", hex: "#E21D2D" },
    { label: "黃", hex: "#FFC20E" },
    { label: "青", hex: "#14B8C4" },
    { label: themeMode === "bright" ? "深藍" : "白", hex: contrastInk },
  ];

  const effectiveInk =
    (inkHex === "#FFFFFF" && themeMode === "bright") ||
    (inkHex === "#0B1230" && themeMode === "dark")
      ? contrastInk
      : inkHex;

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const allStrokes = activeStrokeRef.current
      ? [...strokesRef.current, activeStrokeRef.current]
      : strokesRef.current;

    for (const s of allStrokes) {
      if (s.points.length === 0) continue;
      ctx.save();
      ctx.globalAlpha = s.alpha;
      ctx.strokeStyle = s.color;
      ctx.fillStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (s.points.length === 1) {
        ctx.beginPath();
        ctx.arc(s.points[0].x, s.points[0].y, s.width / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(s.points[0].x, s.points[0].y);
        for (let i = 1; i < s.points.length; i++) {
          ctx.lineTo(s.points[i].x, s.points[i].y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    redrawCanvas();
    const onResize = () => redrawCanvas();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open, redrawCanvas]);

  const handleUndo = useCallback(() => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current = strokesRef.current.slice(0, -1);
    setStrokeCount(strokesRef.current.length);
    redrawCanvas();
  }, [redrawCanvas]);

  const handleClear = useCallback(() => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    redrawCanvas();
  }, [redrawCanvas]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndo();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, handleUndo]);

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    activeStrokeRef.current = {
      color: effectiveInk,
      width: brushMode === "highlighter" ? 18 : 3,
      alpha: brushMode === "highlighter" ? 0.34 : 1,
      points: [{ x: e.clientX, y: e.clientY }],
    };
    redrawCanvas();
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!activeStrokeRef.current) return;
    activeStrokeRef.current.points.push({ x: e.clientX, y: e.clientY });
    redrawCanvas();
  }

  function finishStroke() {
    if (!activeStrokeRef.current) return;
    strokesRef.current = [...strokesRef.current, activeStrokeRef.current];
    activeStrokeRef.current = null;
    setStrokeCount(strokesRef.current.length);
    redrawCanvas();
  }

  if (!open) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-label="課堂投影手寫畫布"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishStroke}
        onPointerCancel={finishStroke}
        className="fixed inset-0 z-[65] h-full w-full touch-none cursor-crosshair"
      />

      <div
        role="toolbar"
        aria-label="螢幕畫筆工具列"
        className="rail-frame fixed bottom-20 md:bottom-5 left-1/2 -translate-x-1/2 z-[70] max-w-[95vw] px-2.5 py-2 shadow-2xl flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 bg-[#0B1230]/95"
      >
        <div className="flex items-center gap-1 pr-1 border-r border-white/20">
          {swatches.map((sw) => {
            const active = effectiveInk === sw.hex;
            return (
              <button
                key={sw.label}
                type="button"
                aria-label={`畫筆顏色：${sw.label}`}
                title={sw.label}
                onClick={() => setInkHex(sw.hex)}
                className={`h-6 w-6 rounded-full border-2 ui-transition ${
                  active ? "scale-110 border-white" : "border-white/30 opacity-80"
                }`}
                style={{ backgroundColor: sw.hex }}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setBrushMode("pen")}
          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold ${
            brushMode === "pen" ? "rail-btn-cobalt" : "rail-btn"
          }`}
        >
          <PenTool className="h-3.5 w-3.5" strokeWidth={2.2} />
          <span>細筆</span>
        </button>

        <button
          type="button"
          onClick={() => setBrushMode("highlighter")}
          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold ${
            brushMode === "highlighter" ? "rail-btn-cobalt" : "rail-btn"
          }`}
        >
          <Highlighter className="h-3.5 w-3.5" strokeWidth={2.2} />
          <span>螢光筆</span>
        </button>

        <button
          type="button"
          disabled={strokeCount === 0}
          onClick={handleUndo}
          className="rail-btn inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold disabled:opacity-35"
        >
          <Undo2 className="h-3.5 w-3.5" strokeWidth={2} />
          <span>復原</span>
        </button>

        <button
          type="button"
          disabled={strokeCount === 0}
          onClick={handleClear}
          className="rail-btn inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold disabled:opacity-35"
        >
          <Eraser className="h-3.5 w-3.5" strokeWidth={2} />
          <span>清空</span>
        </button>

        <button
          type="button"
          onClick={onClose}
          className="rail-btn-primary inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2.2} />
          <span>結束畫筆 (Esc)</span>
        </button>
      </div>
    </>
  );
}
