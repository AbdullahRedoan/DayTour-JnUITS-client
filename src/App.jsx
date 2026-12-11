import { useState } from "react";
import { LockKeyhole } from "lucide-react";
import { ThemeProvider } from "./context/ThemeContext";
import ThemeToggle from "./components/ThemeToggle";
import WavyBackground from "./components/WavyBackground";
import HeroSection from "./components/HeroSection";
import TimelineSection from "./components/TimelineSection";
import RegistrationSection from "./components/RegistrationSection";
import StatusLookupSection from "./components/StatusLookupSection";
import AdminDashboard from "./components/AdminDashboard";

export default function App() {
  const [isAdminOpen, setIsAdminOpen] = useState(false);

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
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="font-ui text-xs tracking-wide text-[var(--text-soft)]">
              Day Tour with JnUITS&nbsp;&middot;&nbsp;Jagannath University IT Society
            </p>
            <button
              type="button"
              onClick={() => setIsAdminOpen(true)}
              aria-haspopup="dialog"
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-ui text-[11px] font-medium text-[var(--text-soft)] transition-colors hover:text-[var(--accent-strong)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <LockKeyhole size={12} aria-hidden="true" />
              Admin
            </button>
          </div>
        </footer>

        {/* Discreet, full-screen admin view */}
        {isAdminOpen && (
          <AdminDashboard onClose={() => setIsAdminOpen(false)} />
        )}
      </div>
    </ThemeProvider>
  );
}
