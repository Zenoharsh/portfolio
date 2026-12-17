"use client";

import { useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { getTheme, subscribeTheme, toggleTheme, type Theme } from "../lib/theme";

export default function ThemeToggle() {
  // Server render has no theme; the inline script has already set the real one by hydration
  const theme = useSyncExternalStore<Theme | null>(subscribeTheme, getTheme, () => null);
  const next = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme ? `Switch to ${next} theme` : "Toggle theme"}
      title={theme ? `Switch to ${next} theme` : undefined}
      className="relative flex items-center justify-center h-8 w-8 shrink-0 rounded-full border border-ink/10 text-ink/60 transition-colors duration-300 hover:text-ink hover:border-ink/25 cursor-pointer overflow-hidden"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {theme && (
          <motion.span
            key={theme}
            initial={{ y: 14, opacity: 0, rotate: -40 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            exit={{ y: -14, opacity: 0, rotate: 40 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex"
          >
            {theme === "dark" ? <Moon size={14} /> : <Sun size={14} />}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
