"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/brand/logo";
import { PRIMARY_NAV } from "@/components/site/nav-items";
import Link from "@/components/ui/link";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Moves the ball under `target`. Writes the styles directly, so nothing is rendered again. */
function hop(ball: HTMLElement | null, target: HTMLElement | null | undefined) {
  if (!ball) return;
  // Nothing to point at, or the menu is not shown in a window this narrow.
  if (!target?.offsetWidth) {
    ball.style.opacity = "0";
    return;
  }
  const to = target.offsetLeft + target.offsetWidth / 2;
  const from = ball.style.opacity === "1" ? new DOMMatrixReadOnly(getComputedStyle(ball).transform).m41 : to;
  ball.style.opacity = "1";
  ball.style.transform = `translateX(${to}px)`;
  const distance = Math.abs(to - from);
  if (distance < 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // The path of a thrown ball: even sideways, a parabola upwards.
  const height = 8 + distance / 18;
  ball.animate(
    Array.from({ length: 13 }, (_, i) => {
      const t = i / 12;
      return { transform: `translate(${from + (to - from) * t}px, ${-4 * height * t * (1 - t)}px)` };
    }),
    { duration: 230 + distance / 2 },
  );
}

/**
 * The menu on wide screens. The ball of the logo lies under the current page
 * and hops to the item under the pointer.
 */
function DesktopNav({ pathname }: { pathname: string }) {
  const listRef = useRef<HTMLUListElement>(null);
  const ballRef = useRef<HTMLLIElement>(null);

  const rest = useCallback(() => hop(ballRef.current, listRef.current?.querySelector<HTMLElement>("li:has([aria-current])")), []);

  useEffect(() => {
    rest();
    window.addEventListener("resize", rest);
    // Widths change slightly once the web fonts are in.
    void document.fonts?.ready.then(rest);
    return () => window.removeEventListener("resize", rest);
  }, [rest, pathname]);

  return (
    <nav aria-label="Primary" className="hidden lg:block">
      <ul ref={listRef} onPointerLeave={rest} className="relative flex items-center">
        {PRIMARY_NAV.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li
              key={item.href}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") hop(ballRef.current, event.currentTarget);
              }}
              onFocus={(event) => hop(ballRef.current, event.currentTarget)}
              onBlur={rest}
            >
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center px-4 text-base font-medium tracking-[-0.015em] transition-colors",
                  active ? "text-fg" : "text-fg-2 hover:text-fg",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
        <li
          ref={ballRef}
          role="presentation"
          aria-hidden
          className="pointer-events-none absolute bottom-0.5 -left-[3px] h-1.5 w-1.5 rounded-full bg-signal opacity-0 transition-opacity"
        />
      </ul>
    </nav>
  );
}

export function SiteHeader({
  companyName,
  email,
  socials,
}: {
  companyName: string;
  email: string | null;
  socials: Array<{ label: string; url: string }>;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Close the menu whenever the route changes.
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    if (open) setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // While the menu is open, the page behind it is out of reach: for screen
    // readers with `aria-hidden`, for the keyboard with `onKey` below. The top
    // bar with the close button stays usable. Not with `inert`: that makes the
    // browser restyle every element of the page, and on phones the menu then
    // opens noticeably later.
    const behind = document.querySelectorAll<HTMLElement>('#main, #main ~ footer, a[href="#main"]');
    behind.forEach((element) => element.setAttribute("aria-hidden", "true"));
    // The menu only exists below the `lg` breakpoint. Turning a tablet sideways
    // would hide it while the page stays locked, so it closes instead.
    const wide = window.matchMedia("(min-width: 64rem)");
    const onWide = () => {
      if (wide.matches) setOpen(false);
    };
    wide.addEventListener("change", onWide);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (event.key !== "Tab") return;
      // Tab goes round in the top bar and the menu.
      const stops = [...document.querySelectorAll<HTMLElement>("body > header a, body > header button, #mobile-menu a")].filter(
        (element) => element.getClientRects().length > 0,
      );
      const at = stops.indexOf(document.activeElement as HTMLElement);
      const last = stops.length - 1;
      if (at !== -1 && at !== (event.shiftKey ? 0 : last)) return;
      event.preventDefault();
      stops[event.shiftKey ? last : 0]?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      behind.forEach((element) => element.removeAttribute("aria-hidden"));
      wide.removeEventListener("change", onWide);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header className="tone-ink fixed inset-x-0 top-0 z-50 h-[var(--header-height)]">
        <div className="container-site flex h-full items-center justify-between gap-4">
          <Link href="/" className="-m-2 shrink-0 p-2" aria-label={`${companyName} home page`} onClick={close}>
            <Wordmark name={companyName} />
          </Link>

          <DesktopNav pathname={pathname} />

          <Link href="/contact" className="btn btn-sm btn-primary hidden lg:inline-flex" aria-current={isActive(pathname, "/contact") ? "page" : undefined}>
            Contact
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className="-mr-2 flex h-12 w-12 items-center justify-center rounded-full lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {/* Two lines that turn into a cross. */}
            <span className="relative block h-2.5 w-6">
              <span
                className={cn(
                  "menu-line absolute inset-x-0 top-0 h-0.5 rounded-full bg-fg transition-transform duration-300 ease-out-expo",
                  open && "translate-y-1 rotate-45",
                )}
              />
              <span
                className={cn(
                  "menu-line absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-fg transition-transform duration-300 ease-out-expo",
                  open && "-translate-y-1 -rotate-45",
                )}
              />
            </span>
          </button>
        </div>
      </header>

      {/* The menu on phones and tablets drops down from under the top bar. */}
      <div id="mobile-menu" role="dialog" aria-label="Site navigation" hidden={!open} className="fixed inset-0 z-40 lg:hidden">
        <button type="button" tabIndex={-1} aria-hidden className="absolute inset-0 bg-ink/70" onClick={close} />
        <nav
          aria-label="Mobile"
          className="tone-ink container-site absolute inset-x-0 top-0 max-h-dvh animate-[drop-down_0.35s_var(--ease-out-expo)] overflow-y-auto rounded-b-[var(--cup)] pt-[calc(var(--header-height)+1rem)] pb-10"
        >
          <ul>
            {PRIMARY_NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={close}
                    className="flex items-center gap-3 py-2 font-display text-[2.25rem] leading-tight font-semibold tracking-[-0.045em]"
                  >
                    {item.label}
                    {active ? <span aria-hidden className="mt-2 h-3 w-3 rounded-full bg-signal" /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link href="/contact" onClick={close} className="btn btn-lg btn-primary mt-7 w-full">
            Contact us
          </Link>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
            {email ? (
              <li>
                <a href={`mailto:${email}`} className="link">
                  {email}
                </a>
              </li>
            ) : null}
            {socials.map((social) => (
              <li key={social.url}>
                <a href={social.url} target="_blank" rel="noopener noreferrer me" className="link">
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
