import { createFileRoute, Link } from "@tanstack/react-router";
import { Truck, ShieldCheck, Sparkles, Headphones } from "lucide-react";
import { SiteLayout } from "@/components/shop/SiteLayout";
import { ProductCard } from "@/components/shop/ProductCard";
import { HeroSlideshow } from "@/components/shop/HeroSlideshow";
import { CATEGORIES } from "@/lib/catalog";
import { useShop } from "@/lib/shop-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Amazing Grace Boutique — Clothes, Watches, Perfumes & Jewelry" },
      {
        name: "description",
        content:
          "Shop clothes, watches, perfumes and fine jewelry at Amazing Grace Boutique. Curated products, fast Kampala delivery and pay on delivery.",
      },
      { property: "og:title", content: "Amazing Grace Boutique — Online Shop" },
      {
        property: "og:description",
        content: "Curated clothes, watches, perfumes and jewelry with cart, checkout and fast delivery.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const PERKS = [
  { icon: Truck, title: "Fast delivery", text: "Same-day within Kampala, 1–3 days countrywide.", to: "/delivery" },
  { icon: ShieldCheck, title: "Genuine goods", text: "Every piece is inspected before it ships.", to: "/about" },
  { icon: Sparkles, title: "Fresh arrivals", text: "Browse our latest products.", to: "/browse" },
  { icon: Headphones, title: "Real support", text: "Talk to a human 8am–8pm, seven days a week.", to: "/contact" },
] as const;

function HomePage() {
  const { products } = useShop();

  return (
    <SiteLayout>
      <section className="relative overflow-hidden border-b border-border">
        <div
          className="kitenge-home-hero absolute inset-0 bg-cover bg-center bg-no-repeat brightness-[1.35] saturate-[1.45]"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-foreground/55" aria-hidden="true" />
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-6 px-4 py-10 sm:gap-8 sm:py-14 lg:grid-cols-2 lg:py-20">
          <div>
            <span className="inline-block rounded-full bg-hero-foreground/15 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-hero-foreground backdrop-blur-sm sm:text-xs">
              <span className="dark:text-bright-surface-foreground">New season · Discover our collection</span>
            </span>
            <h1 className="mt-3 font-serif text-3xl font-bold leading-[1.1] text-hero-foreground [text-shadow:0_2px_12px_rgb(0_0_0/0.55)] dark:text-bright-surface-foreground dark:[text-shadow:none] sm:mt-4 sm:text-4xl lg:text-5xl">
              Amazing Grace Boutique
            </h1>
            <p className="mt-3 max-w-xl text-sm font-medium leading-relaxed text-hero-foreground [text-shadow:0_1px_8px_rgb(0_0_0/0.5)] dark:text-bright-surface-foreground dark:[text-shadow:none] sm:mt-4 sm:text-base">
              Clothes, watches, perfumes and jewelry — all in one graceful storefront. Browse the catalogue,
              fill your cart, and let us bring it to your door.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:mt-6 sm:flex-row sm:flex-wrap">
              <Link
                to="/browse"
                search={{ category: "All", q: "", page: 1 }}
                className="inline-flex min-h-[2.75rem] items-center justify-center rounded-md bg-hero-foreground px-5 py-2.5 text-sm font-semibold text-foreground dark:text-bright-surface-foreground hover:bg-hero-foreground/90 sm:px-6 sm:py-3"
              >
                Browse the shop
              </Link>
              <Link
                to="/about"
                className="inline-flex min-h-[2.75rem] items-center justify-center rounded-md border border-hero-foreground/30 bg-hero-foreground/10 px-5 py-2.5 text-sm font-semibold text-hero-foreground dark:text-bright-surface-foreground backdrop-blur-sm hover:bg-hero-foreground/20 sm:px-6 sm:py-3"
              >
                About us
              </Link>
            </div>
          </div>
          <HeroSlideshow />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        {PERKS.map((perk) => (
          <Link
            key={perk.title}
            to={perk.to}
            className="rounded-lg border border-border bg-card p-4 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98]"
          >
            <perk.icon className="size-5 text-accent-foreground" />
            <h3 className="mt-3 text-sm font-semibold text-foreground">{perk.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{perk.text}</p>
          </Link>
        ))}
      </section>

      {products.length === 0 && <p className="mx-auto max-w-7xl px-4 py-10 text-center text-muted-foreground">Our collection is coming soon. Products will appear here as they are added.</p>}
      {CATEGORIES.filter(category => products.some(p => p.category === category)).map((category) => (
        <section key={category} className="mx-auto max-w-7xl px-4 py-6">
          <div className="mb-4 flex items-end justify-between">
            <h2 className="font-serif text-2xl font-bold text-foreground">{category}</h2>
            <Link to="/browse" search={{ category, q: "", page: 1 }} className="text-sm font-medium text-accent-foreground hover:underline">
              See all →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {products
              .filter((p) => p.category === category)
              .slice(0, 6)
              .map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
          </div>
        </section>
      ))}
    </SiteLayout>
  );
}
