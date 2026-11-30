"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, CornerDownLeft } from "lucide-react";
import { PROFILE } from "@/constants/profile";
import { SearchIcon } from "@/components/icons/search-icon";
import { SunIcon } from "@/components/icons/sun-icon";
import { MoonIcon } from "@/components/icons/moon-icon";
import { Toast } from "@/components/ui/Toast";
import type { ThemeMode } from "@/hooks/useTheme";
import { EASE_OUT, EASE_UI, SPRING_GLIDE, SPRING_MODAL } from "@/lib/motion";
import {
  editorialNavigate,
  setSmoothScrollPaused,
} from "@/utils/editorialNavigate";

type CommandGroup = "Navigate" | "Links" | "Theme";

interface CommandItem {
  id: string;
  label: string;
  group: CommandGroup;
  href?: string;
  external?: boolean;
  action?: "toggle-theme" | "copy-discord" | "copy-email";
}

const STATIC_COMMANDS: CommandItem[] = [
  { id: "top", label: "Go to Top", href: "#top", group: "Navigate" },
  { id: "about", label: "About", href: "#about", group: "Navigate" },
  { id: "music", label: "Jukebox", href: "#music", group: "Navigate" },
  {
    id: "activity",
    label: "GitHub Activity",
    href: "#activity",
    group: "Navigate",
  },
  { id: "skills", label: "Stack", href: "#skills", group: "Navigate" },
  { id: "projects", label: "Projects", href: "#projects", group: "Navigate" },
  {
    id: "certifications",
    label: "Certifications",
    href: "#certifications",
    group: "Navigate",
  },
  { id: "contact", label: "Contact", href: "#contact", group: "Navigate" },
  { id: "resume", label: "Resume", href: "/resume", group: "Links" },
  {
    id: "github",
    label: "GitHub · @DShivam9",
    href: PROFILE.socials.github,
    group: "Links",
    external: true,
  },
  {
    id: "linkedin",
    label: "LinkedIn · Shivam Diwan",
    href: PROFILE.socials.linkedin,
    group: "Links",
    external: true,
  },
  {
    id: "portfolio",
    label: "Portfolio",
    href: PROFILE.socials.portfolio,
    group: "Links",
    external: true,
  },
  {
    id: "spotify",
    label: "Spotify Playlist",
    href: PROFILE.socials.spotifyPlaylist,
    group: "Links",
    external: true,
  },
  {
    id: "email",
    label: `Copy Email · ${PROFILE.email}`,
    group: "Links",
    action: "copy-email",
  },
  {
    id: "discord",
    label: `Copy Discord · @${PROFILE.socials.discord}`,
    group: "Links",
    action: "copy-discord",
  },
];

const GROUP_ORDER: CommandGroup[] = ["Navigate", "Links", "Theme"];

export interface CommandPaletteProps {
  open: boolean;
  theme: ThemeMode;
  onClose: () => void;
  onToggleTheme: () => void;
}

export function CommandPalette({
  open,
  theme,
  onClose,
  onToggleTheme,
}: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedCmd, setCopiedCmd] = useState<{
    title: string;
    detail: string;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const copyToastTimerRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (copyToastTimerRef.current) {
        window.clearTimeout(copyToastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => {
      setQuery("");
      setSelectedIndex(0);
      inputRef.current?.focus();
    }, 20);

    setSmoothScrollPaused(true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      setSmoothScrollPaused(false);
    };
  }, [open]);

  const allCommands: CommandItem[] = [
    ...STATIC_COMMANDS,
    {
      id: "theme-toggle",
      label: theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
      group: "Theme",
      action: "toggle-theme",
    },
  ];

  const filtered = allCommands.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const grouped = GROUP_ORDER.map((group) => ({
    group,
    items: filtered.filter((item) => item.group === group),
  })).filter((section) => section.items.length > 0);

  const flatFiltered = grouped.flatMap((section) => section.items);
  const indexById = new Map(flatFiltered.map((item, idx) => [item.id, idx]));

  const showCopyToast = (title: string, detail: string) => {
    setCopiedCmd({ title, detail });
    if (copyToastTimerRef.current) {
      window.clearTimeout(copyToastTimerRef.current);
    }
    copyToastTimerRef.current = window.setTimeout(
      () => setCopiedCmd(null),
      2200,
    );
  };

  const runCommand = (item: CommandItem) => {
    onClose();
    if (item.action === "toggle-theme") {
      onToggleTheme();
      return;
    }
    if (item.action === "copy-email") {
      navigator.clipboard
        ?.writeText(PROFILE.email)
        .then(() => showCopyToast("Email copied", PROFILE.email))
        .catch(() => {});
      return;
    }
    if (item.action === "copy-discord") {
      navigator.clipboard
        ?.writeText(PROFILE.socials.discord)
        .then(() =>
          showCopyToast("Discord copied", `@${PROFILE.socials.discord}`),
        )
        .catch(() => {});
      return;
    }
    if (!item.href) return;
    if (item.external) {
      window.open(item.href, "_blank", "noopener,noreferrer");
    } else if (item.href.startsWith("/")) {
      router.push(item.href);
    } else {
      editorialNavigate(item.href, shouldReduceMotion);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (flatFiltered.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % flatFiltered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(
        (prev) => (prev - 1 + flatFiltered.length) % flatFiltered.length,
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = flatFiltered[selectedIndex] ?? flatFiltered[0];
      if (target) runCommand(target);
    }
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="cmd-palette"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { duration: 0.24, ease: EASE_OUT },
            }}
            exit={{
              opacity: 0,
              transition: { duration: 0.26, ease: EASE_OUT },
            }}
            onClick={onClose}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-bg/75 px-4 backdrop-blur-sm"
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.94, y: 14 }
              }
              animate={
                shouldReduceMotion
                  ? { opacity: 1, transition: { duration: 0.14 } }
                  : { opacity: 1, scale: 1, y: 0, transition: SPRING_MODAL }
              }
              exit={
                shouldReduceMotion
                  ? { opacity: 0, transition: { duration: 0.14 } }
                  : {
                      opacity: 0,
                      scale: 0.95,
                      y: 10,
                      transition: { duration: 0.2, ease: EASE_UI },
                    }
              }
              className="w-full max-w-xl overflow-hidden rounded-2xl bg-surface shadow-[0_0_0_1px_rgba(128,128,136,0.12),0_28px_80px_rgba(0,0,0,0.55)]"
            >
              <div className="flex items-center gap-3 px-5 pb-3 pt-4">
                <SearchIcon size={16} className="shrink-0 text-text-muted" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedIndex(0);
                  }}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Type a section, link, or theme..."
                  className="w-full bg-transparent text-base text-text placeholder:text-text-muted focus:outline-none"
                />
                <kbd className="rounded-md bg-surface-hover px-2 py-0.5 font-mono text-[10px] text-text-secondary">
                  ESC
                </kbd>
              </div>

              <div
                data-lenis-prevent
                className="no-scrollbar max-h-96 overflow-y-auto overscroll-contain p-2"
              >
                {grouped.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
                    <Image
                      src="/logos/confused-cloud.svg"
                      alt=""
                      width={48}
                      height={48}
                      className="h-12 w-12 object-contain"
                    />
                    <p className="text-sm text-text-secondary">
                      Nothing for{" "}
                      <span className="font-mono text-text">
                        &ldquo;{query.trim()}&rdquo;
                      </span>
                      . Either it doesn&apos;t exist or I forgot to build it.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {grouped.map((section) => (
                      <div key={section.group}>
                        <p className="px-3 pb-1.5 pt-1 font-mono text-[10px] uppercase tracking-wider text-text-muted">
                          {section.group}
                        </p>
                        <ul className="relative isolate flex flex-col gap-0.5">
                          {section.items.map((item) => {
                            const itemIndex = indexById.get(item.id) ?? 0;
                            const isSelected = itemIndex === selectedIndex;
                            const isThemeItem = item.action === "toggle-theme";

                            return (
                              <li key={item.id} className="relative">
                                <button
                                  type="button"
                                  onMouseEnter={() =>
                                    setSelectedIndex(itemIndex)
                                  }
                                  onFocus={() => setSelectedIndex(itemIndex)}
                                  onClick={() => runCommand(item)}
                                  className={`relative flex w-full cursor-pointer items-center justify-between rounded-[6px] px-3.5 py-2.5 text-left text-sm transition-colors duration-150 ${
                                    isSelected
                                      ? "text-text"
                                      : "text-text-secondary"
                                  }`}
                                >
                                  {isSelected && (
                                    <motion.span
                                      layoutId="cmd-active-row"
                                      transition={
                                        shouldReduceMotion
                                          ? { duration: 0.1 }
                                          : SPRING_GLIDE
                                      }
                                      className="pointer-events-none absolute inset-0 z-0 rounded-[6px] bg-surface-hover"
                                    />
                                  )}
                                  <span className="relative z-10">
                                    {item.label}
                                  </span>
                                  {isThemeItem ? (
                                    theme === "dark" ? (
                                      <SunIcon
                                        size={16}
                                        className="relative z-10 text-text-muted"
                                      />
                                    ) : (
                                      <MoonIcon
                                        size={16}
                                        className="relative z-10 text-text-muted"
                                      />
                                    )
                                  ) : item.external ? (
                                    <ArrowUpRight
                                      className="relative z-10 h-4 w-4 text-text-muted"
                                      strokeWidth={1.5}
                                    />
                                  ) : (
                                    <CornerDownLeft
                                      className="relative z-10 h-4 w-4 text-text-muted"
                                      strokeWidth={1.5}
                                    />
                                  )}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between bg-bg/35 px-5 py-2.5 font-mono text-[11px] text-text-muted">
                <span>↑↓ Navigate</span>
                <span>↵ Open</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Toast
        open={copiedCmd !== null}
        title={copiedCmd?.title ?? ""}
        detail={copiedCmd?.detail ?? ""}
      />
    </>
  );
}
