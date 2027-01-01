import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { MediaImage } from "@/components/ui/media-image";
import type { MediaDTO } from "@/lib/content/types";
import { cn } from "@/lib/utils";

/** The full stop at the end of a headline is the ball of the logo. */
export function Stop() {
  return <span className="stop">.</span>;
}

/** A headline whose final full stop, if it has one, becomes the ball. */
export function Headline({ text }: { text: string }) {
  const trimmed = text.trim();
  if (!trimmed.endsWith(".")) return trimmed;
  return (
    <>
      {trimmed.slice(0, -1)}
      <Stop />
    </>
  );
}

/** Title of a section, with the supporting text and the link beside it on wide screens. */
export function SectionHeader({
  id,
  title,
  description,
  action,
  className,
}: {
  /** The section points here with `aria-labelledby`. */
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-x-12 gap-y-6 lg:grid-cols-12", className)}>
      <h2 id={id} className="text-h2 max-w-[16ch] lg:col-span-7">
        {title}
      </h2>
      {description ? (
        <div className="lg:col-span-5 lg:pt-2">
          <div className="text-lede max-w-xl text-fg-2">{description}</div>
          {action ? <div className="mt-4">{action}</div> : null}
        </div>
      ) : action ? (
        <div className="lg:col-span-5 lg:self-end lg:pb-2 lg:text-right">{action}</div>
      ) : null}
    </div>
  );
}

/** The large picture at the bottom of a page's top. */
export function HeroMedia({ media, color }: { media: MediaDTO; color?: string | null }) {
  return (
    <div
      data-tilt
      className="mt-[clamp(2.5rem,1.5rem+4vw,4.5rem)] overflow-hidden rounded-[var(--radius-tile)]"
      style={{ backgroundColor: color ?? undefined }}
    >
      <MediaImage media={media} priority quality={85} sizes="(min-width: 1600px) 1472px, 92vw" className="w-full" />
    </div>
  );
}

/** The dark top of every page except the home page. */
export function PageHero({
  title,
  description,
  children,
  aside,
  media,
  breadcrumbs,
  hang = false,
}: {
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  /** A large picture under the text. */
  media?: MediaDTO | null;
  /** The trail after "Home", e.g. [{ name: "Contact", path: "/contact" }]. */
  breadcrumbs?: Array<{ name: string; path: string }>;
  /** Leaves room at the bottom for something of the next section that reaches up by `--hang`. */
  hang?: boolean;
}) {
  return (
    <section className="tone-ink cup">
      <div
        className={cn(
          "container-site pt-[calc(var(--header-height)+1.75rem)]",
          hang ? "pb-[calc(var(--hang)+clamp(3rem,2rem+3vw,5rem))]" : "pb-[clamp(3.5rem,2rem+5vw,7rem)]",
        )}
      >
        {breadcrumbs ? <Breadcrumbs items={breadcrumbs} /> : null}
        <div className="mt-[clamp(2.5rem,1rem+5vw,6rem)] grid gap-x-12 gap-y-12 lg:grid-cols-12 lg:items-end">
          <div className={aside ? "lg:col-span-8" : "lg:col-span-11"}>
            <h1 className="text-h1 max-w-[15ch]">{title}</h1>
            {description ? <div className="text-lede mt-7 max-w-2xl text-fg-2">{description}</div> : null}
            {children ? <div className="mt-9">{children}</div> : null}
          </div>
          {aside ? <div className="lg:col-span-4">{aside}</div> : null}
        </div>
        {media ? <HeroMedia media={media} /> : null}
      </div>
    </section>
  );
}
