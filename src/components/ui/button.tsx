import type { ComponentProps, ReactNode } from "react";
import { Icon } from "@/components/ui/icons";
import Link from "@/components/ui/link";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary";
type Size = "sm" | "md" | "lg";

/** The looks are in globals.css (.btn), where they follow the tone of the section. */
export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn("btn", size !== "md" && `btn-${size}`, `btn-${variant}`, className);
}

/** Marks a link that leaves the site. */
function Outside() {
  return (
    <>
      <Icon name="external" className="h-[1.1em] w-[1.1em] shrink-0" />
      <span className="sr-only"> (opens in a new tab)</span>
    </>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  external = false,
  className,
  ...rest
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  /** Another website: opens in a new tab. */
  external?: boolean;
  className?: string;
} & Omit<ComponentProps<"a">, "href" | "className" | "children">) {
  const classes = buttonClasses(variant, size, className);
  if (external) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
        <Outside />
      </a>
    );
  }
  // Addresses such as mailto: are not pages, so the router has nothing to do.
  if (!href.startsWith("/")) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...rest}>
      {children}
    </Link>
  );
}

export function TextLink({
  href,
  children,
  className,
  external,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  external?: boolean;
}) {
  if (external) {
    return (
      <a href={href} className={cn("link inline-flex items-center gap-1", className)} target="_blank" rel="noopener noreferrer">
        {children}
        <Outside />
      </a>
    );
  }
  return (
    <Link href={href} className={cn("link", className)}>
      {children}
    </Link>
  );
}
