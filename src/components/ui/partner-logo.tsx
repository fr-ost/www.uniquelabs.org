import type { MediaDTO } from "@/lib/content/types";

/**
 * A partner logo. These are tiny (128 px WebP) files, so they are served as
 * they are with a plain <img>: no responsive srcset is needed, which keeps the
 * HTML of pages with hundreds of logos (the Partnerships page) small.
 */
export function PartnerLogo({ logo, alt, className }: { logo: MediaDTO; alt: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- deliberate: see the comment above
    <img src={logo.url} alt={alt} width={logo.width ?? 128} height={logo.height ?? 128} loading="lazy" decoding="async" className={className} />
  );
}
