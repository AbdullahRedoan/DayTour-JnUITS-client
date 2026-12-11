import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

/**
 * Fixed circular theme toggle.
 * Positioned bottom-right so it stays reachable without a navbar.
 */
export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={!isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={[
        "fixed bottom-6 right-6 z-50 inline-flex h-12 w-12 items-center justify-center rounded-full",
        "border shadow-lg backdrop-blur-sm transition-all duration-200",
        "hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0",
        "focus-visible:outline-2 focus-visible:outline-offset-3",
        // Light mode appearance (shown when current theme is light)
        "bg-white/95 text-[#0F172A] border-[#c9d9e8] hover:border-[#7cb7dd]",
        // Dark mode appearance (shown when current theme is dark)
        "dark:bg-[#0f1726]/95 dark:text-[#7DD3FC] dark:border-[#2a3f5c] dark:hover:border-[#38BDF8]",
      ].join(" ")}
    >
      {isDark ? (
        <Sun size={20} strokeWidth={1.8} aria-hidden="true" />
      ) : (
        <Moon size={20} strokeWidth={1.8} aria-hidden="true" />
      )}
      <span className="sr-only">{isDark ? "Light mode" : "Dark mode"}</span>
    </button>
  );
}
