"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { FaGithub } from "react-icons/fa6";
import { PROFILE } from "@/constants/profile";
import { SearchIcon, type SearchIconHandle } from "@/components/icons/search-icon";
import { SunIcon, type SunIconHandle } from "@/components/icons/sun-icon";
import { MoonIcon, type MoonIconHandle } from "@/components/icons/moon-icon";
import { editorialNavigate } from "@/utils/editorialNavigate";
import { runPixelThemeTransition } from "@/utils/pixelThemeTransition";
import { InterlockingPattern } from "@/components/ui/SectionDivider";
import { HeartLikeButton } from "@/components/navigation/HeartLikeButton";
import { CommandPalette } from "@/components/navigation/CommandPalette";
import { setThemePreference, useTheme } from "@/hooks/useTheme";
import { EASE_OUT, EASE_UI } from "@/lib/motion";

const NAV_SCROLL_SPRING = { stiffness: 120, damping: 26, mass: 0.9 };

export function Navbar() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const theme = useTheme();
  const sunRef = useRef<SunIconHandle>(null);
  const moonRef = useRef<MoonIconHandle>(null);
  const searchRef = useRef<SearchIconHandle>(null);
  const shouldReduceMotion = useReducedMotion();

  // Continuous scroll-linked spring choreography: edges retreat -> shapes sweep inward -> center SD arrives
  const { scrollY } = useScroll();
  const rawProgress = useTransform(scrollY, [20, 190], [0, 1]);
  const smoothProgress = useSpring(rawProgress, NAV_SCROLL_SPRING);
  const curtainScaleX = useTransform(smoothProgress, [0.08, 0.94], [1, 0]);
  const edgeOpacity = useTransform(smoothProgress, [0, 0.45], [1, 0]);
  const edgeY = useTransform(smoothProgress, [0, 0.45], [0, -5]);
  const edgeScale = useTransform(smoothProgress, [0, 0.45], [1, 0.96]);
  const centerOpacity = useTransform(smoothProgress, [0.52, 1], [0, 1]);
  const centerY = useTransform(smoothProgress, [0.52, 1], [5, 0]);
  const centerScale = useTransform(smoothProgress, [0.52, 1], [0.93, 1]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    runPixelThemeTransition(
      next,
      () => setThemePreference(next),
      Boolean(shouldReduceMotion),
    );
  }, [theme, shouldReduceMotion]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest > 90;
    setScrolled((prev) => (prev === next ? prev : next));
  });

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-bg">
        {/* Full-strength interlocking engraving fades in smoothly on page load */}
        <motion.div
          aria-hidden="true"
          initial={
            shouldReduceMotion
              ? false
              : { opacity: 0, clipPath: "inset(0% 25% 0% 25%)" }
          }
          animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
          transition={{ duration: 0.72, delay: 0.04, ease: EASE_OUT }}
          className="pointer-events-none absolute inset-0"
        >
          <InterlockingPattern />
        </motion.div>

        {/* Bottom hairline rule drawing outward from center */}
        <motion.span
          aria-hidden="true"
          initial={shouldReduceMotion ? false : { scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.56, ease: EASE_OUT }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-px origin-center bg-border"
        />

        <div className="rail-reveal relative mx-auto flex h-16 max-w-5xl items-center justify-between border-x border-border px-6">
          {/* Scroll-linked center-anchored bg curtain: smoothly shrinks inward as you scroll so shapes take over from both rails */}
          <motion.div
            aria-hidden="true"
            style={
              shouldReduceMotion
                ? { opacity: scrolled ? 0 : 1 }
                : { scaleX: curtainScaleX }
            }
            className="pointer-events-none absolute inset-0 origin-center bg-bg will-change-transform"
          />

          <motion.a
            href="#top"
            tabIndex={scrolled ? -1 : 0}
            style={
              shouldReduceMotion
                ? { opacity: scrolled ? 0 : 0.9 }
                : { opacity: edgeOpacity, y: edgeY, scale: edgeScale }
            }
            onClick={(e) => {
              e.preventDefault();
              editorialNavigate("#top", shouldReduceMotion);
            }}
            aria-label={PROFILE.name}
            className={`pressable relative z-10 inline-flex shrink-0 items-center will-change-transform hover:opacity-100 ${
              scrolled ? "pointer-events-none" : ""
            }`}
          >
            <motion.span
              initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0, ease: EASE_OUT }}
              className="inline-flex items-center"
            >
              <Image
                src="/logos/brand-sd.svg"
                alt={PROFILE.name}
                width={44}
                height={22}
                priority
                className="github-app-icon h-[22px] w-auto object-contain"
              />
            </motion.span>
          </motion.a>

          {/* Centered SD mark when scrolled — solid bg island + soft edge feathers keep sweeping shapes clear of logo */}
          <motion.div
            style={
              shouldReduceMotion
                ? { opacity: scrolled ? 1 : 0 }
                : { opacity: centerOpacity, y: centerY, scale: centerScale }
            }
            className="pointer-events-none absolute inset-y-0 left-1/2 z-20 flex -translate-x-1/2 items-center will-change-transform"
          >
            <span
              aria-hidden="true"
              className="h-full w-8 bg-gradient-to-r from-transparent to-bg"
            />
            <a
              href="#top"
              tabIndex={scrolled ? 0 : -1}
              onClick={(e) => {
                e.preventDefault();
                editorialNavigate("#top", shouldReduceMotion);
              }}
              aria-label="Scroll to top"
              className={`pressable inline-flex h-full items-center bg-bg px-5 opacity-95 transition-opacity duration-150 hover:opacity-100 ${
                scrolled ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              <Image
                src="/logos/brand-sd.svg"
                alt={PROFILE.name}
                width={44}
                height={22}
                priority
                className="github-app-icon h-[22px] w-auto object-contain"
              />
            </a>
            <span
              aria-hidden="true"
              className="h-full w-8 bg-gradient-to-l from-transparent to-bg"
            />
          </motion.div>

          <motion.div
            initial={
              shouldReduceMotion ? false : { opacity: 0, y: -8, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.04, ease: EASE_OUT }}
            className="relative z-10 shrink-0"
          >
            <motion.div
              style={
                shouldReduceMotion
                  ? { opacity: scrolled ? 0 : 1 }
                  : { opacity: edgeOpacity, y: edgeY, scale: edgeScale }
              }
              className={`tactile-dock shrink-0 will-change-transform ${
                scrolled ? "pointer-events-none" : ""
              }`}
            >
              {/* Aesthetic Light / Dark Mode Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                onMouseEnter={() => {
                  sunRef.current?.startAnimation();
                  moonRef.current?.startAnimation();
                }}
                onMouseLeave={() => {
                  sunRef.current?.stopAnimation();
                  moonRef.current?.stopAnimation();
                }}
                aria-label={
                  theme === "dark"
                    ? "Switch to light mode"
                    : "Switch to dark mode"
                }
                className="pressable inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors duration-150 hover:text-text"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={theme}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, transform: "rotate(-25deg) scale(0.85)" }
                    }
                    animate={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, transform: "rotate(0deg) scale(1)" }
                    }
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, transform: "rotate(25deg) scale(0.85)" }
                    }
                    transition={{ duration: 0.18, ease: EASE_UI }}
                    className="flex items-center justify-center"
                  >
                    {theme === "dark" ? (
                      <SunIcon ref={sunRef} size={18} />
                    ) : (
                      <MoonIcon ref={moonRef} size={18} />
                    )}
                  </motion.span>
                </AnimatePresence>
              </button>

              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                onMouseEnter={() => searchRef.current?.startAnimation()}
                onMouseLeave={() => searchRef.current?.stopAnimation()}
                aria-label="Open command search"
                className="pressable tactile-key h-8 gap-2.5 px-3 py-0"
              >
                <SearchIcon
                  ref={searchRef}
                  size={14}
                  className="text-text-secondary"
                />
                <span className="hidden sm:inline">Search</span>
                <kbd className="font-mono text-[10px] text-text-muted">⌘K</kbd>
              </button>

              <HeartLikeButton />

              <a
                href={PROFILE.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="pressable inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary transition-colors duration-150 hover:text-text"
              >
                <FaGithub className="h-[18px] w-[18px]" />
              </a>
            </motion.div>
          </motion.div>

          {/* Rail-joint crosshairs matching SectionDivider */}
          <motion.span
            aria-hidden="true"
            initial={
              shouldReduceMotion ? false : { opacity: 0, scale: 0.3, rotate: -45 }
            }
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.4, delay: 0.1, ease: EASE_OUT }}
            className="pointer-events-none absolute -bottom-px -left-px z-10 flex h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 items-center justify-center"
          >
            <span className="absolute h-px w-full bg-border-strong" />
            <span className="absolute h-full w-px bg-border-strong" />
          </motion.span>
          <motion.span
            aria-hidden="true"
            initial={
              shouldReduceMotion ? false : { opacity: 0, scale: 0.3, rotate: -45 }
            }
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.4, delay: 0.1, ease: EASE_OUT }}
            className="pointer-events-none absolute -bottom-px -right-px z-10 flex h-2.5 w-2.5 translate-x-1/2 translate-y-1/2 items-center justify-center"
          >
            <span className="absolute h-px w-full bg-border-strong" />
            <span className="absolute h-full w-px bg-border-strong" />
          </motion.span>
        </div>
      </header>

      <CommandPalette
        open={paletteOpen}
        theme={theme}
        onClose={() => setPaletteOpen(false)}
        onToggleTheme={toggleTheme}
      />
    </>
  );
}
