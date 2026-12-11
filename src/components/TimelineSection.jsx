import { useState } from "react";
import {
  Bus,
  Camera,
  Coffee,
  Flag,
  Info,
  Landmark,
  MapPin,
  Navigation,
  Route,
  Users,
  Utensils,
} from "lucide-react";
import { TIMELINE_META, TOUR_TIMELINE } from "../data/timelineData";

/** Map the string keys in timelineData to actual lucide components. */
const FALLBACK_ICONS = {
  MapPin,
  Bus,
  Coffee,
  Landmark,
  Navigation,
  Camera,
  Utensils,
  Users,
  Flag,
};

/**
 * Mini avatar for a timeline milestone.
 * Falls back to a tinted lucide icon when the image file is not present yet.
 */
function TimelineAvatar({ item }) {
  const [imageFailed, setImageFailed] = useState(false);
  const Icon = FALLBACK_ICONS[item.fallbackIcon] ?? MapPin;

  return (
    <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-muted)] shadow-sm ring-4 ring-[var(--bg-elevated)]">
      {imageFailed ? (
        <span
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300"
        >
          <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
        </span>
      ) : (
        <img
          src={item.avatar}
          alt=""
          aria-hidden="true"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}

export default function TimelineSection() {
  return (
    <section
      id="timeline-section"
      className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 sm:px-8 lg:px-10"
    >
      <div className="surface-card mx-auto max-w-4xl rounded-[1.75rem] px-5 py-9 sm:px-9 sm:py-11 lg:px-12">
        {/* Section heading */}
        <header className="flex items-start gap-4">
          <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-sky-200/80 bg-sky-50 text-sky-700 dark:border-sky-900/70 dark:bg-sky-950/40 dark:text-sky-300 sm:flex">
            <Route size={20} strokeWidth={1.8} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-editorial text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
              {TIMELINE_META.heading}
            </h2>
            <p className="mt-1.5 font-ui text-sm text-[var(--text-muted)] sm:text-[15px]">
              {TIMELINE_META.subheading}
            </p>
          </div>
        </header>

        {/* Vertical milestone list */}
        <ol className="mt-8 sm:mt-10">
          {TOUR_TIMELINE.map((item, index) => {
            const isLast = index === TOUR_TIMELINE.length - 1;

            return (
              <li
                key={`${item.time}-${item.title}`}
                className={`relative flex gap-4 ${isLast ? "" : "pb-7 sm:pb-8"}`}
              >
                {/* Connector line from this avatar to the next one */}
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-5 top-10 w-px -translate-x-1/2 bg-[var(--border-strong)]"
                  />
                )}

                <TimelineAvatar item={item} />

                <div className="min-w-0 flex-1 pt-0.5">
                  <span className="inline-flex items-center rounded-full border border-sky-200/80 bg-sky-50 px-2.5 py-1 font-ui text-[11px] font-semibold tracking-wide text-sky-800 dark:border-sky-900/80 dark:bg-sky-950/50 dark:text-sky-300">
                    {item.time}
                  </span>
                  <p className="mt-2 font-ui text-[15px] font-semibold leading-snug text-[var(--text)] sm:text-base">
                    {item.title}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Destination badge + proposed-schedule note */}
        <div className="mt-8 border-t border-[var(--border)] pt-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-200/80 bg-sky-50 px-3.5 py-1.5 font-ui text-xs font-semibold text-sky-800 dark:border-sky-900/80 dark:bg-sky-950/50 dark:text-sky-300">
            <Flag size={14} aria-hidden="true" />
            {TIMELINE_META.finalDestination}
          </span>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-muted)] px-4 py-3">
            <Info
              size={15}
              className="mt-0.5 shrink-0 text-[var(--accent)]"
              aria-hidden="true"
            />
            <p className="font-ui text-xs leading-relaxed text-[var(--text-soft)] sm:text-[13px]">
              {TIMELINE_META.note}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
