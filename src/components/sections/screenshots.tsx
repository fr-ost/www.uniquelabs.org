import { ScreenshotGallery } from "@/components/sections/screenshot-gallery";
import { MediaImage } from "@/components/ui/media-image";
import type { MediaDTO } from "@/lib/content/types";

/** Screenshots to swipe through and enlarge. The pictures are written here, on the server. */
export function Screenshots({ images, name }: { images: Array<{ id: string; caption: string | null; media: MediaDTO }>; name: string }) {
  return (
    <ScreenshotGallery
      name={name}
      shots={images.map(({ id, caption, media }, index) => {
        const alt = media.alt || `${name} screenshot ${index + 1}`;
        return {
          id,
          caption,
          small: (
            <MediaImage
              media={media}
              alt={alt}
              sizes="(min-width: 1024px) 58vw, 85vw"
              className="w-full transition-transform duration-700 ease-out-expo group-hover:scale-[1.02]"
            />
          ),
          large: <MediaImage key={id} media={media} alt={alt} sizes="92vw" className="mx-auto max-h-[80vh] w-auto rounded-[var(--radius-tile)]" />,
        };
      })}
    />
  );
}
