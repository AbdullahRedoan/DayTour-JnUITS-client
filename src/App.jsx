import { useState } from "react";
import { LockKeyhole } from "lucide-react";
import {
  clearAdminOpen,
  getAdminToken,
  isAdminOpenPersisted,
  setAdminOpen,
} from "./api/admin";
import { ThemeProvider } from "./context/ThemeContext";
import ThemeToggle from "./components/ThemeToggle";
import WavyBackground from "./components/WavyBackground";
import HeroSection from "./components/HeroSection";
import TimelineSection from "./components/TimelineSection";
import RegistrationSection from "./components/RegistrationSection";
import StatusLookupSection from "./components/StatusLookupSection";
import AdminDashboard from "./components/AdminDashboard";

/** Restore the admin view only when the open flag and a session both exist. */
function shouldRestoreAdminView() {
  if (!isAdminOpenPersisted()) return false;

  if (getAdminToken()) return true;

  // A stale open flag without a token would otherwise open the login screen
  // on every refresh for regular visitors.
  clearAdminOpen();
  return false;
}

export default function App() {
  const [isAdminOpen, setIsAdminOpen] = useState(shouldRestoreAdminView);

  function handleOpenAdmin() {
    setAdminOpen();
    setIsAdminOpen(true);
  }

  function handleCloseAdmin() {
    clearAdminOpen();
    setIsAdminOpen(false);
  }

  return (
    <ThemeProvider>
      <div className="relative min-h-screen overflow-x-hidden">
        {/* Shared, fixed wavy contour background */}
        <WavyBackground />

        {/* Fixed theme control (no navbar) */}
        <ThemeToggle />

        <main className="relative z-10">
          <HeroSection />

          {/* Schedule, placed directly before registration */}
          <TimelineSection />

          {/* Two-step registration form (CTA scroll target) */}
          <RegistrationSection />

          {/* Public booking status lookup */}
          <StatusLookupSection />
        </main>

        <footer className="relative z-10 border-t border-(--border) px-5 py-6 sm:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center gap-2.5 text-center">
            <p className="font-ui text-xs tracking-wide text-[var(--text-soft)]">
              Day Tour with JnUITS&nbsp;&middot;&nbsp;Jagannath University IT Society
            </p>
            <p className="max-w-full font-ui text-xs leading-relaxed tracking-wide text-[var(--text-soft)]">
              All Rights Reserved @JnUITS. Developed by{" "}
              <a
                href="https://portfolio-peach-five-67.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline underline-offset-2 transition-colors hover:text-[var(--accent-strong)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                Abdullah Redoan
              </a>
            </p>
            <button
              type="button"
              onClick={handleOpenAdmin}
              aria-haspopup="dialog"
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-ui text-[11px] font-medium text-[var(--text-soft)] transition-colors hover:text-[var(--accent-strong)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <LockKeyhole size={12} aria-hidden="true" />
              Admin
            </button>
          </div>
        </footer>

        {/* Discreet, full-screen admin view */}
        {isAdminOpen && <AdminDashboard onClose={handleCloseAdmin} />}
      </div>
    </ThemeProvider>
  );
}
