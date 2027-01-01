import type { ReactNode } from "react";
import { MediaImage } from "@/components/ui/media-image";
import Link from "@/components/ui/link";
import type { MediaDTO } from "@/lib/content/types";
import { cn } from "@/lib/utils";

/**
 * A picture with a title under it. The whole thing opens `href`; links inside
 * `children` work on their own when they are `relative`.
 */
export function Poster({
  href,
  linkLabel,
  cover,
  color,
  sizes,
  priority,
  className,
  children,
}: {
  href: string;
  linkLabel: string;
  cover: MediaDTO | null;
  /** Shown while the picture loads, and instead of it when there is none. */
  color?: string | null;
  /**
   * End it with 92vw, and leave the quality at 85, like the large picture of
   * the page behind the link (HeroMedia). On a phone that is the same file, so
   * the page opens with its picture already there.
   */
  sizes: string;
  priority?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <article data-tilt className={cn("group relative flex h-full flex-col", className)}>
      <div
        // Leans towards the mouse (components/motion/tilt.ts).
        data-tilt-part
        className="relative overflow-hidden rounded-[var(--radius-tile)] bg-raised"
        // The picture keeps its own proportions (store banners are 1400×560), so nothing is cut off.
        style={{ aspectRatio: cover?.width && cover.height ? `${cover.width} / ${cover.height}` : "5 / 2", backgroundColor: color ?? undefined }}
      >
        {cover ? (
          <MediaImage
            media={cover}
            fill
            priority={priority}
            quality={85}
            sizes={sizes}
            className="transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
          />
        ) : null}
      </div>
      {children}
      <Link href={href} className="absolute inset-0 rounded-[var(--radius-tile)]">
        <span className="sr-only">{linkLabel}</span>
      </Link>
    </article>
  );
}
