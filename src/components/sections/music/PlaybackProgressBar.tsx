"use client";

import { memo, useEffect, useRef } from "react";
import type { TimeListener } from "@/components/sections/music/useMusicPlayer";

function formatSeconds(sec: number) {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${mins}:${rem.toString().padStart(2, "0")}`;
}

/** Isolated progress bar: updates fill via direct GPU transform ref (0 React re-renders/sec on Music) */
export const PlaybackProgressBar = memo(function PlaybackProgressBar({
  duration,
  subscribeTime,
  onSeek,
}: {
  duration: number;
  subscribeTime: (listener: TimeListener) => () => void;
  onSeek: (seconds: number) => void;
}) {
  const fillRef = useRef<HTMLSpanElement | null>(null);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const timeTextRef = useRef<HTMLSpanElement | null>(null);
  const lastWholeSecRef = useRef(-1);

  useEffect(() => {
    return subscribeTime((timeSec, durSec) => {
      const effectiveDur = durSec > 0 ? durSec : duration;
      const ratio =
        effectiveDur > 0 ? Math.min(1, Math.max(0, timeSec / effectiveDur)) : 0;
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${ratio})`;
      }
      const whole = Math.floor(timeSec);
      if (whole !== lastWholeSecRef.current) {
        lastWholeSecRef.current = whole;
        if (timeTextRef.current) {
          timeTextRef.current.textContent = formatSeconds(timeSec);
        }
        if (sliderRef.current) {
          sliderRef.current.setAttribute("aria-valuenow", String(whole));
        }
      }
    });
  }, [duration, subscribeTime]);

  const handlePointer = (clientX: number, el: HTMLElement) => {
    if (!duration) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    onSeek(ratio * duration);
  };

  return (
    <div className="mt-5 flex items-center gap-2.5">
      <span
        ref={timeTextRef}
        className="w-7 shrink-0 font-mono text-[10px] tabular-nums text-white/65"
      >
        0:00
      </span>
      <div
        ref={sliderRef}
        role="slider"
        tabIndex={0}
        aria-label="Seek track position"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={0}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          handlePointer(e.clientX, e.currentTarget);
        }}
        onPointerMove={(e) => {
          if (e.buttons !== 1) return;
          handlePointer(e.clientX, e.currentTarget);
        }}
        className="group relative flex h-5 flex-1 cursor-pointer items-center focus-visible:outline-none"
      >
        <span className="h-[5px] w-full overflow-hidden rounded-full bg-white/20">
          <span
            ref={fillRef}
            className="block h-full origin-left rounded-full bg-white transition-colors duration-150 will-change-transform group-hover:bg-[#1DB954]"
            style={{ transform: "scaleX(0)" }}
          />
        </span>
      </div>
      <span className="w-7 shrink-0 text-right font-mono text-[10px] tabular-nums text-white/65">
        {formatSeconds(duration)}
      </span>
    </div>
  );
});
