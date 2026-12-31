import { getImageProps } from "next/image";
import { preload } from "react-dom";
import type { MediaDTO } from "@/lib/content/types";
import { cn } from "@/lib/utils";

/**
 * A picture from the content files. Raster images are optimised (AVIF/WebP,
 * responsive sizes, lazy-loaded); SVGs are served as they are. The dimensions
 * are always written down, so nothing jumps while a picture loads.
 *
 * It writes the same <img> as the `Image` component of Next.js. That one also
 * runs in the visitor's browser, for features this site does not use, and has
 * to be downloaded for it. This one is finished on the server. Browser
 * components should therefore receive a rendered <MediaImage> instead of
 * importing it, as in `sections/screenshots.tsx`.
 */
export function MediaImage({
  media,
  className,
  sizes,
  priority = false,
  fill = false,
  quality,
  alt,
}: {
  media: Omit<MediaDTO, "id">;
  className?: string;
  sizes?: string;
  /** For the main picture of the first screen: loads at once and before other pictures. */
  priority?: boolean;
  /** Covers the parent, which needs a size and `relative`. */
  fill?: boolean;
  quality?: 60 | 75 | 85;
  alt?: string;
}) {
  const {
    // Next.js makes the alternative text transparent. If a picture is missing, that text is all there is.
    props: { style: _transparent, ...props },
  } = getImageProps({
    src: media.url,
    alt: alt ?? media.alt,
    width: media.width ?? 1200,
    height: media.height ?? 800,
    className: cn(fill ? "absolute inset-0 h-full w-full object-cover" : "h-auto", className),
    unoptimized: media.mimeType === "image/svg+xml",
    loading: priority ? "eager" : "lazy",
    fetchPriority: priority ? "high" : undefined,
    quality: quality ?? 75,
    sizes: sizes ?? (fill ? "100vw" : undefined),
  });
  if (priority) {
    // Also part of a page that is fetched ahead, so its main picture is on the way before the click.
    preload(props.src, { as: "image", imageSrcSet: props.srcSet, imageSizes: props.sizes, fetchPriority: "high" });
  }
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- both come from getImageProps
  return <img {...props} />;
}
