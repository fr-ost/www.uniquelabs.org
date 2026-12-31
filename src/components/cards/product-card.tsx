import { Poster } from "@/components/cards/poster";
import { StageBadge } from "@/components/ui/badges";
import { Icon } from "@/components/ui/icons";
import { MediaImage } from "@/components/ui/media-image";
import type { MediaDTO, ProductCardDTO } from "@/lib/content/types";
import { PLATFORM_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

const LOGO = {
  sm: { box: "h-12 w-12 rounded-[0.85rem] text-xl", pixels: 48 },
  lg: { box: "h-20 w-20 rounded-[1.4rem] text-3xl md:h-24 md:w-24 md:rounded-[1.65rem]", pixels: 96 },
};

export function ProductLogo({ logo, name, size = "sm", className }: { logo: MediaDTO | null; name: string; size?: keyof typeof LOGO; className?: string }) {
  const { box, pixels } = LOGO[size];
  return (
    <div className={cn("flex shrink-0 items-center justify-center overflow-hidden bg-raised", box, className)}>
      {logo ? (
        <MediaImage media={logo} alt={`${name} logo`} sizes={`${pixels}px`} className="h-full w-full object-contain p-[12%]" />
      ) : (
        <span aria-hidden className="font-display font-semibold">
          {name.trim().charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

/** External "Product Page" link: opens the product's own website. */
export function ProductPageLink({ href, name, className }: { href: string; name: string; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn("btn btn-sm btn-secondary", className)}>
      Product Page
      <Icon name="external" className="h-4 w-4" />
      <span className="sr-only"> for {name} (opens in a new tab)</span>
    </a>
  );
}

/** The store banner of a product with its name and one line about it. */
export function ProductPoster({
  product,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 92vw",
  priority,
}: {
  product: ProductCardDTO;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <Poster
      href={`/products/${product.slug}`}
      linkLabel={`Learn more about ${product.name}`}
      cover={product.cover}
      color={product.accentColor}
      sizes={sizes}
      priority={priority}
    >
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <h3 className="text-h3">{product.name}</h3>
        {product.stage === "AVAILABLE" ? null : <StageBadge stage={product.stage} />}
      </div>
      {product.tagline ? <p className="mt-1.5 text-lg text-fg-2">{product.tagline}</p> : null}
    </Poster>
  );
}

/** Everything somebody needs to choose between our products. */
export function ProductCard({ product, priority }: { product: ProductCardDTO; priority?: boolean }) {
  return (
    <Poster
      href={`/products/${product.slug}`}
      linkLabel={`Learn more about ${product.name}`}
      cover={product.cover}
      color={product.accentColor}
      sizes="(min-width: 1024px) 50vw, 92vw"
      priority={priority}
    >
      <div className="mt-6 flex items-center gap-4">
        <ProductLogo logo={product.logo} name={product.name} />
        <div className="min-w-0">
          <h3 className="text-h3">{product.name}</h3>
          <p className="flex flex-wrap items-center gap-x-4 text-[0.9375rem] text-fg-3">
            {product.platforms.map((platform) => PLATFORM_LABELS[platform]).join(", ") || product.category?.name}
            <StageBadge stage={product.stage} />
          </p>
        </div>
      </div>
      {product.tagline ? <p className="mt-5 text-lg font-semibold">{product.tagline}</p> : null}
      <p className="mt-1.5 max-w-xl text-fg-2">{product.summary}</p>
      {product.websiteUrl ? (
        <div className="mt-auto pt-6">
          <ProductPageLink href={product.websiteUrl} name={product.name} className="relative z-10" />
        </div>
      ) : null}
    </Poster>
  );
}
