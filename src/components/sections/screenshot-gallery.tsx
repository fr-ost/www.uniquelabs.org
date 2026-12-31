"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Icon } from "@/components/ui/icons";

export interface Shot {
  id: string;
  caption: string | null;
  /** The picture in the row, and the one in the viewer. */
  small: ReactNode;
  large: ReactNode;
}

const BUTTON = "flex h-11 w-11 items-center justify-center rounded-full transition-colors";

/** Screenshots in a row to swipe through. A click opens one large, in a <dialog>. Pages use `Screenshots`. */
export function ScreenshotGallery({ shots, name }: { shots: Shot[]; name: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState<number | null>(null);

  const open = (index: number) => {
    // Render the picture and its buttons first, so the viewer never opens empty and focus lands on a real button.
    flushSync(() => setActive(index));
    dialogRef.current?.showModal();
    closeRef.current?.focus();
  };
  const close = useCallback(() => {
    dialogRef.current?.close();
  }, []);
  const step = useCallback(
    (delta: number) => setActive((current) => (current === null ? 0 : (current + delta + shots.length) % shots.length)),
    [shots.length],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => setActive(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    dialog.addEventListener("close", onClose);
    dialog.addEventListener("keydown", onKey);
    return () => {
      dialog.removeEventListener("close", onClose);
      dialog.removeEventListener("keydown", onKey);
    };
  }, [step]);

  // The page behind the viewer stays where it is while the viewer is open.
  const viewing = active !== null;
  useEffect(() => {
    if (!viewing) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [viewing]);

  const current = active === null ? null : shots[active];

  return (
    <>
      <ul className="-mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-4 overflow-x-auto overscroll-x-contain px-[var(--gutter)] pb-4 [scrollbar-width:thin] md:gap-6">
        {shots.map((shot, index) => (
          <li key={shot.id} className="w-[85%] shrink-0 snap-start sm:w-[70%] lg:w-[58%]">
            <figure>
              <button
                type="button"
                onClick={() => open(index)}
                className="group block w-full cursor-zoom-in overflow-hidden rounded-[var(--radius-tile)] bg-raised"
                aria-label={`Enlarge screenshot ${index + 1}${shot.caption ? `: ${shot.caption}` : ""}`}
              >
                {shot.small}
              </button>
              {shot.caption ? <figcaption className="mt-3 text-fg-2">{shot.caption}</figcaption> : null}
            </figure>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className="tone-ink m-auto max-h-[92vh] w-[min(92vw,1400px)] overflow-visible bg-transparent p-0 backdrop:bg-ink/95"
        aria-label={`${name} screenshots`}
        onClick={(event) => {
          if (event.target === dialogRef.current) close();
        }}
      >
        {current ? (
          <figure className="relative">
            {current.large}
            <figcaption className="mt-4 flex items-center justify-between gap-4 text-fg-2">
              <span>{current.caption ?? `${name} screenshot ${(active ?? 0) + 1}`}</span>
              <span className="tabular shrink-0">
                {(active ?? 0) + 1} of {shots.length}
              </span>
            </figcaption>
            <div className="absolute -top-14 right-0 flex gap-2">
              {shots.length > 1 ? (
                <>
                  <button type="button" onClick={() => step(-1)} className={`${BUTTON} bg-raised hover:bg-line`} aria-label="Previous screenshot">
                    <Icon name="previous" className="h-5 w-5" />
                  </button>
                  <button type="button" onClick={() => step(1)} className={`${BUTTON} bg-raised hover:bg-line`} aria-label="Next screenshot">
                    <Icon name="next" className="h-5 w-5" />
                  </button>
                </>
              ) : null}
              <button ref={closeRef} type="button" onClick={close} className={`${BUTTON} bg-signal text-ink hover:bg-paper`} aria-label="Close">
                <Icon name="close" className="h-5 w-5" />
              </button>
            </div>
          </figure>
        ) : null}
      </dialog>
    </>
  );
}
