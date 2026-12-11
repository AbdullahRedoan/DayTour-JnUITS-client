/**
 * Shared subtle wavy topographic / river-like contour background.
 *
 * - Fixed to the viewport so the pattern spans the full site consistently.
 * - Uses the CSS variable `--wave-line`, which switches with the theme.
 * - Purely decorative: aria-hidden and no pointer events.
 */
export default function WavyBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g
          fill="none"
          stroke="var(--wave-line)"
          strokeWidth="1"
          strokeLinecap="round"
        >
          {/* Upper contour band */}
          <path d="M-40 120 C 180 80, 320 170, 560 130 S 900 40, 1120 95 S 1340 170, 1500 120" />
          <path d="M-40 170 C 200 130, 340 220, 580 175 S 920 85, 1140 140 S 1360 210, 1500 165" />
          <path d="M-40 220 C 220 185, 360 270, 600 225 S 940 135, 1160 185 S 1375 255, 1500 215" />
          <path d="M-40 272 C 240 240, 390 320, 630 278 S 960 190, 1185 238 S 1385 300, 1500 268" />

          {/* Middle river-like flow */}
          <path d="M-60 420 C 160 380, 300 470, 520 430 S 780 340, 980 390 S 1220 500, 1500 440" />
          <path d="M-60 465 C 170 430, 320 515, 540 475 S 800 385, 1000 435 S 1240 545, 1500 485" />
          <path d="M-60 510 C 185 478, 340 560, 560 520 S 820 430, 1020 480 S 1260 585, 1500 530" />
          <path d="M-60 558 C 200 528, 360 605, 585 565 S 845 478, 1045 525 S 1275 625, 1500 575" />

          {/* Lower contour band */}
          <path d="M-40 700 C 200 660, 360 750, 600 710 S 920 620, 1140 670 S 1360 760, 1500 710" />
          <path d="M-40 748 C 220 712, 380 798, 620 758 S 940 668, 1160 718 S 1375 805, 1500 758" />
          <path d="M-40 796 C 240 762, 400 845, 640 805 S 960 718, 1180 766 S 1385 848, 1500 806" />
          <path d="M-40 846 C 260 815, 420 892, 660 854 S 980 770, 1200 815 S 1395 892, 1500 855" />

          {/* A few gentle side contours for depth */}
          <path d="M860 -20 C 840 120, 920 220, 900 360 S 980 520, 940 660 S 1000 800, 960 940" />
          <path d="M910 -20 C 890 130, 970 230, 950 370 S 1030 530, 990 670 S 1050 810, 1010 940" />
          <path d="M220 620 C 260 700, 240 780, 300 860 S 340 940, 320 980" />
          <path d="M270 640 C 310 715, 290 790, 345 865 S 385 945, 365 985" />
        </g>
      </svg>
    </div>
  );
}
