"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { EASE_OUT } from "@/lib/motion";

const ROUTE_EASE = EASE_OUT;

/**
 * Per-navigation arrival for subpages (/resume, 404).
 * Home (/) skips the outer fade so Hero's opening choreography plays at full contrast from frame 0.
 */
export default function Template({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion || pathname === "/") {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: ROUTE_EASE }}
    >
      {children}
    </motion.div>
  );
}
