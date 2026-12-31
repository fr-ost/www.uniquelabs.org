/**
 * The icons of this site, on a 24 × 24 grid. Straight ends and hard corners,
 * like the U of the logo.
 *
 * They are plain SVG on purpose: the icons of a package such as lucide-react
 * also run in the visitor's browser and have to be downloaded for it.
 */
const PATHS = {
  /** A link that opens another website. */
  external: "M6.5 17.5 17 7M8 6.5h9.5V16",
  down: "m5.5 9 6.5 6.5L18.5 9",
  previous: "M15 5.5 8.5 12l6.5 6.5",
  next: "m9 5.5 6.5 6.5L9 18.5",
  close: "m6 6 12 12M18 6 6 18",
  plus: "M12 4.5v15M4.5 12h15",
  download: "M12 3.5V15M6.5 10l5.5 5.5 5.5-5.5M4 20h16",
  website: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0c-5 5-5 13 0 18 5-5 5-13 0-18ZM3 12h18",
} as const;

/** Decoration only: whatever an icon stands for must also be there as text. */
export function Icon({ name, className, strokeWidth = 2.25 }: { name: keyof typeof PATHS; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} aria-hidden className={className}>
      <path d={PATHS[name]} />
    </svg>
  );
}
