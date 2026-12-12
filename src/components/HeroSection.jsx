import { ArrowDown, CalendarDays, Clock, MapPin, Ticket } from "lucide-react";
import { useState } from "react";

/**
 * Tour destination frames.
 * The `src` paths match the requested local image names so the developer can
 * drop in real photos easily. SVG placeholders are included as working fallbacks.
 */
const DESTINATIONS = [
  {
    name: "Shashi Lodge",
    location: "Mymensingh",
    src: "/images/shashi-lodge.jpg",
    fallback: "/images/shashi-lodge.svg",
    alt: "Shashi Lodge in Mymensingh",
    // Organic frame shape + stagger offset for the collage.
    frameClass:
      "rounded-[2rem_1rem_2rem_1rem] lg:-rotate-2 lg:translate-x-1",
    aspect: "aspect-[4/5]",
  },
  {
    name: "JKKNIU",
    location: "Trishal, Mymensingh",
    src: "/images/jkkniu.jpeg",
    fallback: "/images/jkkniu.svg",
    alt: "Jatiya Kabi Kazi Nazrul Islam University campus",
    frameClass:
      "rounded-[1rem_2rem_1rem_2rem] lg:rotate-2 lg:-translate-x-2 lg:-translate-y-3",
    aspect: "aspect-[4/5]",
  },
  {
    name: "Zainul Abedin Park",
    location: "Mymensingh",
    src: "./images/shilpacharya-park.jpg",
    fallback: "/images/shilpacharya-park.svg",
    alt: "Shilpacharya Zainul Abedin Park in Mymensingh",
    frameClass:
      "rounded-[2rem_1rem_2rem_1rem] lg:-rotate-1 lg:translate-x-2 lg:translate-y-1",
    aspect: "aspect-[4/5]",
  },
  {
    name: "Bangladesh Agricultural University",
    location: "Mymensingh",
    src: "/images/bau.jpg",
    fallback: "/images/bau.svg",
    alt: "Bangladesh Agricultural University campus in Mymensingh",
    frameClass:
      "rounded-[1.75rem_1rem_1.75rem_1rem] lg:rotate-1 lg:-translate-x-2 lg:-translate-y-1",
    aspect: "aspect-[4/5]",
  },
];

const INFO_PILLS = [
  { icon: CalendarDays, label: "18 December 2026" },
  { icon: Ticket, label: "Fee: 350 BDT" },
  { icon: Clock, label: "Deadline: 18 Dec 2026" },
];

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function DestinationCard({ spot }) {
  const [imgSrc, setImgSrc] = useState(spot.src);
  const [failed, setFailed] = useState(false);

  const handleError = () => {
    // Try the bundled SVG placeholder once; if that also fails, show the CSS fallback.
    if (imgSrc !== spot.fallback) {
      setImgSrc(spot.fallback);
    } else {
      setFailed(true);
    }
  };

  return (
    <figure
      className={[
        "group relative overflow-hidden border border-[var(--border)] bg-[var(--bg-muted)]",
        "shadow-[0_10px_30px_rgba(15,23,42,0.10)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.35)]",
        "transition-transform duration-300 hover:-translate-y-1",
        spot.frameClass,
        spot.aspect,
      ].join(" ")}
    >
      {/* Image (or a styled fallback if the file is missing). */}
      {!failed ? (
        <img
          src={imgSrc}
          alt={spot.alt}
          loading="lazy"
          onError={handleError}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-linear-to-br from-[#d7e8f5] via-[#b9d4e8] to-[#8fb3cc] dark:from-[#13243a] dark:via-[#18314d] dark:to-[#0b1626]">
          <div className="absolute inset-0 flex items-center justify-center px-4">
            <span className="font-editorial text-center text-lg text-[#1e3a5f]/70 dark:text-[#b6cde3]/70">
              {spot.name}
            </span>
          </div>
        </div>
      )}

      {/* Soft top sheen for depth (subtle, not a loud gradient). */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/5 via-transparent to-transparent dark:from-black/20" />

      {/* Bottom scrim keeps the nameplate readable without covering the subject. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-[#07111f]/88 via-[#07111f]/38 to-transparent" />

      {/* Nameplate: anchored to the bottom edge so it never overlaps the subject. */}
      <figcaption className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
        <p className="font-ui text-[15px] font-semibold leading-snug tracking-wide text-white drop-shadow-sm sm:text-base">
          {spot.name}
        </p>
        <p className="mt-1 font-ui text-[11px] font-medium uppercase tracking-[0.18em] text-sky-100/80">
          {spot.location}
        </p>
      </figcaption>
    </figure>
  );
}

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="relative z-10 mx-auto flex w-full max-w-7xl items-center px-5 pb-14 pt-14 sm:px-8 sm:pt-16 lg:min-h-screen lg:px-10 lg:py-20"
    >
      <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-3 lg:gap-8">
        {/* Left: hero copy & actions */}
        <div className="lg:col-span-2">
          <div className="inline-flex items-center gap-2.5">
            <img
              src="/images/JnUITS.svg"
              alt=""
              aria-hidden="true"
              className="h-6 w-6 shrink-0 object-contain sm:h-7 sm:w-7"
            />
            <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--accent-strong)] sm:text-xs">
              Jagannath University IT Society
            </p>
          </div>

          {/* Three-line stacked title */}
          <div className="mt-5 space-y-1 sm:space-y-2">
            <h1 className="font-script text-[3.6rem] leading-[0.95] tracking-wide text-[var(--text)] sm:text-[4.8rem] md:text-[5.6rem] lg:text-[6.4rem]">
              Day Tour
            </h1>
            <p className="font-editorial text-[2rem] italic leading-none text-[var(--text-muted)] sm:text-[2.6rem] md:text-[3rem]">
              with
            </p>
            <p className="font-editorial text-[3.4rem] font-bold leading-[0.95] tracking-tight text-[var(--text)] sm:text-[4.6rem] md:text-[5.4rem] lg:text-[6rem]">
              JnUITS
            </p>
          </div>

          {/* Location pill badge */}
          <div className="mt-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)]/80 px-4 py-2 font-ui text-sm font-medium text-[var(--text)] shadow-sm backdrop-blur-sm">
              <MapPin
                size={15}
                className="shrink-0 text-[var(--accent)]"
                aria-hidden="true"
              />
              <span className="text-[var(--text-muted)]">Destination:</span>
              <span className="font-semibold text-[var(--text)]">Mymensingh</span>
            </span>
          </div>

          {/* Short tour description */}
          <p className="mt-6 max-w-2xl font-ui text-base leading-relaxed text-[var(--text-muted)] sm:text-lg sm:leading-relaxed">
            A refreshing day away with the JnUITS family&mdash;explore the charm
            of Mymensingh, from heritage and campus greens to the stories that
            make the journey memorable. Good company, easy travel, and a day
            worth keeping.
          </p>

          {/* Compact info pills */}
          <div className="mt-7 flex flex-wrap gap-3">
            {INFO_PILLS.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-muted)]/80 px-4 py-2 font-ui text-sm font-medium text-[var(--text)]"
              >
                <Icon
                  size={15}
                  className="shrink-0 text-[var(--accent)]"
                  aria-hidden="true"
                />
                {label}
              </span>
            ))}
          </div>

          {/* CTA buttons */}
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => scrollToSection("register-section")}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3 font-ui text-sm font-semibold text-[#06263a] shadow-[0_8px_24px_rgba(56,189,248,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#38bdf8] hover:shadow-[0_10px_28px_rgba(56,189,248,0.32)] active:translate-y-0 dark:text-[#041a28] dark:hover:bg-[#7dd3fc]"
            >
              Register Now
              <ArrowDown size={16} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("status-section")}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--border-strong)] bg-transparent px-7 py-3 font-ui text-sm font-semibold text-[var(--text)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:bg-[var(--bg-elevated)] active:translate-y-0"
            >
              Check Status
            </button>
          </div>

          {/* Compact caption */}
          <p className="mt-5 font-ui text-xs leading-relaxed tracking-wide text-[var(--text-soft)] sm:text-[13px]">
            bKash / Nagad{" "}
            <span className="mx-1.5 text-[var(--border-strong)]" aria-hidden="true">
              &middot;
            </span>{" "}
            Limited slots available{" "}
            <span className="mx-1.5 text-[var(--border-strong)]" aria-hidden="true">
              &middot;
            </span>{" "}
            Student ID required
          </p>
        </div>

        {/* Right: staggered four-frame Mymensingh collage */}
        <div className="lg:col-span-1">
          <div className="mx-auto grid max-w-md grid-cols-2 gap-4 sm:max-w-lg sm:gap-5 lg:max-w-none lg:grid-cols-2 lg:gap-4">
            {/* Frame 1: Shashi Lodge */}
            <div className="col-span-1 pt-4 sm:pt-6 lg:pt-8">
              <DestinationCard spot={DESTINATIONS[0]} />
            </div>

            {/* Frame 2: JKKNIU */}
            <div className="col-span-1">
              <DestinationCard spot={DESTINATIONS[1]} />
            </div>

            {/* Frame 3: Zainul Abedin Park */}
            <div className="col-span-1">
              <DestinationCard spot={DESTINATIONS[2]} />
            </div>

            {/* Frame 4: BAU (final destination anchor) */}
            <div className="col-span-1">
              <DestinationCard spot={DESTINATIONS[3]} />
            </div>
          </div>

          {/* Small collage caption */}
          <p className="mt-5 text-center font-ui text-[11px] uppercase tracking-[0.22em] text-[var(--text-soft)]">
            Glimpses of Mymensingh
          </p>
        </div>
      </div>
    </section>
  );
}
