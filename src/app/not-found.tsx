import type { Metadata } from "next";
import { LogoMark, Wordmark } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import Link from "@/components/ui/link";
import { Headline } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Page not found | Unique Labs",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="container-site flex min-h-svh flex-col">
      <div className="flex h-[var(--header-height)] items-center">
        <Link href="/" aria-label="Unique Labs home page">
          <Wordmark />
        </Link>
      </div>
      <div className="flex flex-1 flex-col justify-center py-14">
        <p className="sr-only">Error 404</p>
        {/* 404, with the logo as the zero. */}
        <div aria-hidden className="flex items-end font-display text-[clamp(8.5rem,min(33vw,46svh),26rem)] leading-[0.72] font-semibold tracking-[-0.05em] select-none">
          4
          <LogoMark tight className="mx-[0.06em] h-[0.79em]" />4
        </div>
        <h1 className="text-h2 mt-12 max-w-[20ch]">
          <Headline text="This page doesn't exist." />
        </h1>
        <p className="text-lede mt-5 max-w-lg text-fg-2">The link may be broken, or the page may have moved. Let&apos;s get you somewhere useful.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/" size="lg">
            Back to home
          </ButtonLink>
          <ButtonLink href="/products" size="lg" variant="secondary">
            Explore products
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
