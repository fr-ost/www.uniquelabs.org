"use client";

import { useEffect } from "react";
import { LogoMark } from "@/components/brand/logo";
import { ButtonLink, buttonClasses } from "@/components/ui/button";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-site flex min-h-[85svh] flex-col justify-center pt-[calc(var(--header-height)+3rem)] pb-16">
      <LogoMark tight className="h-24 w-auto self-start" />
      <h1 className="text-h1 mt-12 max-w-[14ch]">We couldn&apos;t load this page</h1>
      <p className="text-lede mt-6 max-w-lg text-fg-2">This is on us, not you. Please try again. If it keeps happening, let us know.</p>
      {error.digest ? <p className="mt-3 text-[0.9375rem] text-fg-3">Reference: {error.digest}</p> : null}
      <div className="mt-9 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className={buttonClasses("primary", "lg")}>
          Try again
        </button>
        <ButtonLink href="/" size="lg" variant="secondary">
          Back to home
        </ButtonLink>
      </div>
    </section>
  );
}
