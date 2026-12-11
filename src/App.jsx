import { ThemeProvider } from "./context/ThemeContext";
import ThemeToggle from "./components/ThemeToggle";
import WavyBackground from "./components/WavyBackground";
import HeroSection from "./components/HeroSection";
import TimelineSection from "./components/TimelineSection";
import RegistrationSection from "./components/RegistrationSection";
import StatusLookupSection from "./components/StatusLookupSection";

export default function App() {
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

        <footer className="relative z-10 border-t border-(--border) px-5 py-6 text-center sm:px-8">
          <p className="font-ui text-xs tracking-wide text-[var(--text-soft)]">
            Day Tour with JnUITS&nbsp;&middot;&nbsp;Jagannath University IT Society
          </p>
        </footer>
      </div>
    </ThemeProvider>
  );
}
