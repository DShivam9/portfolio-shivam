"use client";

import { useEffect, useRef, useState } from "react";

const IST_24_HM = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const IST_24_HMS = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

const IST_12_HMS = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

export function LiveClock({
  className = "font-mono text-xs tabular-nums text-text-muted",
  showSeconds = false,
  hour12 = false,
}: {
  className?: string;
  showSeconds?: boolean;
  hour12?: boolean;
}) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const [time, setTime] = useState("");

  useEffect(() => {
    const el = spanRef.current;
    const formatter = hour12
      ? IST_12_HMS
      : showSeconds
        ? IST_24_HMS
        : IST_24_HM;
    const intervalMs = showSeconds || hour12 ? 1_000 : 15_000;

    let visible = true;
    const update = () => {
      if (!document.hidden && visible) {
        setTime(`${formatter.format(new Date())} IST`);
      }
    };

    update();
    const id = window.setInterval(update, intervalMs);
    const onVisibility = () => update();
    document.addEventListener("visibilitychange", onVisibility);

    let observer: IntersectionObserver | null = null;
    if (el) {
      observer = new IntersectionObserver(
        (entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
          if (visible) update();
        },
        { threshold: 0 },
      );
      observer.observe(el);
    }

    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
    };
  }, [showSeconds, hour12]);

  return (
    <span ref={spanRef} suppressHydrationWarning className={className}>
      {time || "--:-- IST"}
    </span>
  );
}
