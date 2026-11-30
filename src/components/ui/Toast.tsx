"use client";

import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Heart } from "lucide-react";
import { EASE_UI } from "@/lib/motion";

export interface ToastProps {
  open: boolean;
  title: string;
  detail: string;
  icon?: "check" | "heart";
}

export function Toast({ open, title, detail, icon = "check" }: ToastProps) {
  const shouldReduceMotion = useReducedMotion();
  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={
            shouldReduceMotion
              ? { opacity: 0 }
              : { opacity: 0, transform: "translateY(8px) scale(0.95)" }
          }
          animate={
            shouldReduceMotion
              ? { opacity: 1 }
              : { opacity: 1, transform: "translateY(0px) scale(1)" }
          }
          exit={
            shouldReduceMotion
              ? { opacity: 0 }
              : { opacity: 0, transform: "translateY(8px) scale(0.95)" }
          }
          transition={{ duration: 0.24, ease: EASE_UI }}
          className="tactile-dock pointer-events-none fixed bottom-6 right-6 z-[80] origin-bottom-right shadow-[inset_0_1px_0_rgba(255,255,255,0.1),inset_0_-1px_0_rgba(0,0,0,0.2),0_12px_36px_rgba(0,0,0,0.42)]"
        >
          <span
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
              icon === "heart" ? "text-[#f43f5e]" : "text-text"
            }`}
          >
            {icon === "heart" ? (
              <Heart className="h-4 w-4 fill-[#f43f5e]" strokeWidth={2} />
            ) : (
              <Check className="h-4 w-4" strokeWidth={2.2} />
            )}
          </span>
          <span className="tactile-key h-8 cursor-default gap-2 px-3 py-0">
            <span className="text-xs font-medium text-text">{title}</span>
            <span className="hidden font-mono text-[11px] text-text-muted sm:inline">
              {detail}
            </span>
          </span>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
