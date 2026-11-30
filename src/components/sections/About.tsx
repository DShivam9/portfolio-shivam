"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { AboutCloudPeekers } from "@/components/ui/CloudPeeker";
import { ScrollHeading } from "@/components/ui/ScrollReveal";
import { EASE_OUT } from "@/lib/motion";

const ABOUT_POINTS = [
  <>
    <strong className="font-medium text-text">Full-stack developer</strong>{" "}
    based in <strong className="font-medium text-text">Hyderabad</strong>,
    building complete web products end to end, from backend systems and APIs to
    clean, responsive interfaces.
  </>,
  <>
    <strong className="font-medium text-text">Learn best by building:</strong> I
    pick up new tools and frameworks by turning them into real, impactful
    software, working through edge cases firsthand, and iterating until the
    result holds up.
  </>,
  <>
    Use <strong className="font-medium text-text">Claude Code</strong>,{" "}
    <strong className="font-medium text-text">Cursor</strong>, and{" "}
    <strong className="font-medium text-text">Antigravity</strong> daily, and
    keep exploring new AI tools as they come out. I drive the architecture and
    design, and use AI to move faster.
  </>,
  <>
    Take ownership of what I ship, sweat the details that make products
    genuinely enjoyable to use, and want to be around{" "}
    <strong className="font-medium text-text">strong engineers</strong> where I
    can contribute and grow fast.
  </>,
] as const;

export function About() {
  const listRef = useRef<HTMLUListElement>(null);
  const inView = useInView(listRef, { once: true, amount: 0.3 });
  const shouldReduceMotion = useReducedMotion();

  return (
    <section id="about" className="w-full scroll-mt-16">
      <div className="section-shell">
        <div className="relative z-10 flex items-end justify-between border-b border-border px-6 py-2.5 sm:px-10">
          <ScrollHeading>
            <h2 className="section-title">About</h2>
          </ScrollHeading>

          <div className="-mb-3.5 -mt-2">
            <AboutCloudPeekers />
          </div>
        </div>

        <ul
          ref={listRef}
          className="relative z-20 list-disc space-y-3.5 bg-bg px-6 py-6 pl-11 font-mono text-sm leading-relaxed text-text-secondary marker:text-text-muted [text-wrap:pretty] sm:px-10 sm:py-7 sm:pl-14"
        >
          {ABOUT_POINTS.map((content, idx) => (
            <motion.li
              key={idx}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={
                inView || shouldReduceMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 12 }
              }
              transition={{
                duration: 0.56,
                delay: 0.08 + idx * 0.065,
                ease: EASE_OUT,
              }}
            >
              {content}
            </motion.li>
          ))}
        </ul>
      </div>

      <SectionDivider />
    </section>
  );
}
