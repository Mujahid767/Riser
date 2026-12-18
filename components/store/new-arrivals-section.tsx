"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import ProductCard from "@/components/product/product-card";
import FramedRiserImage from "@/components/ui/framed-riser-image";
import type { StoreProduct } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import type { SiteContent } from "@/lib/cms/types";
import type { ImageFraming } from "@/lib/images/framing";
import {
  GIFT_EDITION_SLUG,
  isGiftEdition,
  isSpecialEdition,
  NEW_ARRIVAL_TABS,
  SPECIAL_EDITION_SLUG,
} from "@/lib/products/special-edition";

/** A product belongs to a tab by its category OR (for Special Edition) by its special-edition tag. */
function matchesTab(product: StoreProduct, category: string): boolean {
  if (category === "all") return true;
  if (category === SPECIAL_EDITION_SLUG) return isSpecialEdition(product.tags);
  if (category === GIFT_EDITION_SLUG) return isGiftEdition(product.tags);
  // "Baby Frocks" shows every frock: regular baby frocks and baby party frocks.
  if (category === "baby-frock") {
    return product.category === "baby-frock" || product.category === "baby-party-frock";
  }
  return product.category === category;
}

export default function NewArrivalsSection({
  copy,
  products: allProducts,
  hiddenCategories = [],
}: {
  copy: SiteContent["newArrivals"];
  products: StoreProduct[];
  hiddenCategories?: string[];
}) {
  const [activeTab, setActiveTab] = useState("all");
  const hiddenSet = new Set(hiddenCategories);

  // Always show All New Drops first and Special Edition second (even before items are tagged);
  // keep individual product category tabs visible whenever not hidden and stocked with products.
  const visibleTabs = NEW_ARRIVAL_TABS.filter(
    (tab) =>
      tab.category === "all" ||
      tab.category === SPECIAL_EDITION_SLUG ||
      tab.category === GIFT_EDITION_SLUG ||
      (!hiddenSet.has(tab.category) && allProducts.some((p) => matchesTab(p, tab.category)))
  );

  const maxProducts = 40;
  const highlighted = allProducts.filter((p) => p.isNew || p.isBestSeller);
  const fallbackPool =
    highlighted.length >= maxProducts
      ? highlighted
      : [...highlighted, ...allProducts.filter((p) => !p.isNew && !p.isBestSeller)];

  const filteredProducts =
    activeTab === "all"
      ? fallbackPool.slice(0, maxProducts)
      : allProducts.filter((p) => matchesTab(p, activeTab));

  // Resolve each card's cover photo: prefer admin-configured CMS photo + framing, else distinct fallback.
  const customTabUrls = copy.tabImages ?? {};
  const customTabFramings = copy.tabFramings ?? {};
  const usedFallbackUrls = new Set<string>(Object.values(customTabUrls).filter(Boolean));

  const resolvedCovers = new Map<string, { url: string; framing?: ImageFraming }>();
  for (const tab of visibleTabs) {
    const customUrl = customTabUrls[tab.category]?.trim();
    if (customUrl) {
      resolvedCovers.set(tab.category, {
        url: customUrl,
        framing: customTabFramings[tab.category],
      });
      continue;
    }

    const pool =
      tab.category === "all"
        ? fallbackPool
        : allProducts.filter((p) => matchesTab(p, tab.category));
    const distinct = pool.find((p) => p.imageUrl && !usedFallbackUrls.has(p.imageUrl));
    const chosen = distinct ?? pool.find((p) => Boolean(p.imageUrl));
    if (chosen?.imageUrl) {
      usedFallbackUrls.add(chosen.imageUrl);
      resolvedCovers.set(tab.category, {
        url: chosen.imageUrl,
        framing: chosen.imageFraming?.[chosen.imageUrl],
      });
    }
  }

  return (
    <section className="py-8 sm:py-12 bg-[#09090d] border-b border-white/10 select-none">
      <div className="container-store">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-5 pb-4 border-b border-white/10 gap-3">
          <div>
            <p className="text-[10px] font-mono tracking-[0.35em] uppercase text-brand-500 font-bold mb-2 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-brand-500" />
              {copy.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-[0.05em] font-sans">
              {copy.title}
            </h2>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.25em] uppercase text-neutral-400 hover:text-white transition-colors group"
          >
            <span>{copy.linkLabel}</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        {/* Category photo cards (compact horizontal strip tuned for phone shoppers) */}
        <div
          className="flex items-start gap-2.5 sm:gap-3 overflow-x-auto pb-2 mb-5 scrollbar-none snap-x"
          role="tablist"
          aria-label="Browse by category"
        >
          {visibleTabs.map((tab) => {
            const active = activeTab === tab.category;
            const special =
              tab.category === SPECIAL_EDITION_SLUG || tab.category === GIFT_EDITION_SLUG;
            const cover = resolvedCovers.get(tab.category);
            return (
              <button
                key={tab.category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.category)}
                className="group snap-start shrink-0 w-[76px] sm:w-[96px] text-center cursor-pointer"
              >
                <span
                  className={cn(
                    "relative block aspect-[4/5] w-full overflow-hidden border-2 bg-neutral-950 transition-all",
                    active
                      ? special
                        ? "border-amber-300 shadow-lg shadow-amber-300/20"
                        : "border-white shadow-lg shadow-white/10"
                      : special
                      ? "border-amber-300/50 group-hover:border-amber-300"
                      : "border-white/15 group-hover:border-white/40"
                  )}
                >
                  {cover ? (
                    <span
                      className={cn(
                        "absolute inset-0 transition-opacity",
                        active ? "opacity-100" : "opacity-80 group-hover:opacity-100"
                      )}
                    >
                      <FramedRiserImage
                        src={cover.url}
                        alt=""
                        framing={cover.framing}
                        containerAspect={4 / 5}
                        sizes="96px"
                        loading="lazy"
                      />
                    </span>
                  ) : (
                    <span className="absolute inset-0 bg-gradient-to-b from-neutral-800 to-neutral-950 flex items-center justify-center">
                      {special && <Sparkles className="w-5 h-5 text-amber-300/70" />}
                    </span>
                  )}
                  <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />
                  {special && (
                    <span className="absolute top-1 left-1 inline-flex items-center justify-center w-4 h-4 bg-amber-300 text-black">
                      <Sparkles className="w-2.5 h-2.5" />
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    "mt-1.5 block min-h-[2.4em] text-[9px] sm:text-[10px] leading-tight font-mono tracking-[0.06em] uppercase font-bold break-words",
                    active
                      ? special
                        ? "text-amber-300"
                        : "text-white"
                      : special
                      ? "text-amber-200/80 group-hover:text-amber-200"
                      : "text-neutral-400 group-hover:text-white"
                  )}
                >
                  {tab.label}
                </span>
                <span
                  className={cn(
                    "mt-0.5 mx-auto block h-0.5 transition-all",
                    active ? (special ? "w-6 bg-amber-300" : "w-6 bg-white") : "w-0 bg-transparent"
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map((product, idx) => (
              <ProductCard key={product.id} {...product} priority={idx < 4} />
            ))}
          </div>
        ) : (
          <div className="border border-white/10 bg-[#0c0c11] p-10 text-center space-y-3">
            <p className="text-xs font-mono tracking-[0.2em] uppercase text-amber-300">
              {activeTab === GIFT_EDITION_SLUG ? "GIFT EDITION CURATION" : "SPECIAL EDITION CURATION"}
            </p>
            <p className="text-sm text-neutral-300 max-w-md mx-auto">
              Our {activeTab === GIFT_EDITION_SLUG ? "Gift Edition" : "Special Edition"} pieces are coming shortly. Explore all new drops in the meantime.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-black text-xs font-bold uppercase tracking-[0.18em] hover:bg-neutral-200 transition-colors"
            >
              Show All Drops
            </button>
          </div>
        )}

        {/* Bottom Banner */}
        <div className="mt-16 p-8 border border-white/10 bg-[#0c0c11] flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-[10px] font-mono tracking-[0.3em] uppercase text-neutral-500 mb-1">
              {copy.bannerEyebrow}
            </p>
            <h3 className="text-lg sm:text-xl font-black text-white uppercase tracking-wider">
              {copy.bannerTitle}
            </h3>
            <p className="text-xs text-neutral-400 mt-1">
              {copy.bannerBody}
            </p>
          </div>
          <Link
            href="/contact"
            className="btn-luxury-outline shrink-0 whitespace-nowrap text-xs"
          >
            {copy.bannerCta}
          </Link>
        </div>
      </div>
    </section>
  );
}
