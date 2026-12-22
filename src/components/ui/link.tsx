import NextLink from "next/link";
import type { ComponentProps } from "react";

/**
 * A link to another page of this site. Use it instead of `next/link`.
 *
 * On its own, Next.js downloads every linked page as soon as its link scrolls
 * into view. The home page links to 30 pages, so reading it once fetched all
 * of them in the background: more data than the page itself. With this
 * component a page is fetched when somebody is about to open it, see
 * `components/site/page-prefetch.tsx`.
 */
export default function Link(props: Omit<ComponentProps<typeof NextLink>, "prefetch">) {
  return <NextLink {...props} prefetch={false} />;
}
