"use client";

import { useEffect, useState } from "react";
import type { Product } from "@hausofmusa/types";
import { listProducts } from "@hausofmusa/data";
import { CAN_USE_API, getDb } from "@/lib/api";
import { CATEGORY_LABELS } from "@/lib/productCategories";
import { EditorialHero } from "@/components/editorial/EditorialHero";
import { HorizontalShowcase } from "@/components/editorial/HorizontalShowcase";
import { ExpandableEntry } from "@/components/editorial/ExpandableEntry";
import { CtaSection } from "@/components/editorial/CtaSection";
import { NeonScrollLight } from "@/components/motion/NeonScrollLight";

export function ProductsShowcase({ products }: { products: Product[] }) {
  const [liveProducts, setLiveProducts] = useState(products);

  useEffect(() => {
    setLiveProducts(products);
  }, [products]);

  useEffect(() => {
    if (!CAN_USE_API) return;
    let cancelled = false;

    listProducts(getDb(), { pageSize: 50 })
      .then((data) => {
        if (!cancelled) setLiveProducts(data.items);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#dedede] text-black">
      <NeonScrollLight />
      <EditorialHero
        eyebrow="Products"
        ghostWord="Products"
        title="Eight products, one engineering standard."
        description="ERP systems, SaaS platforms, AI infrastructure, and everything between - each built and maintained by the same team."
      />

      {liveProducts.length === 0 ? (
        <p className="px-6 pb-32 text-sm text-black/50 sm:px-12 lg:px-24">
          No products published yet - check back soon, or visit the admin dashboard to publish some.
        </p>
      ) : (
        <HorizontalShowcase>
          {liveProducts.map((product, index) => (
            <ExpandableEntry
              key={product.slug}
              index={String(index + 1).padStart(2, "0")}
              eyebrow={CATEGORY_LABELS[product.category] ?? product.category}
              title={product.name}
              summary={product.tagline}
              revealDelay={Math.min(index * 0.06, 0.4)}
              className="relative z-10 w-[82vw] sm:w-[60vw] lg:w-[30rem]"
              titleClassName="font-sans font-bold tracking-[-1px]"
              media={
                product.coverImage ? (
                  <div className="mb-6 flex h-28 items-center justify-center rounded-xl bg-black/[0.03] p-5 sm:h-32">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.coverImage}
                      alt={`${product.name} logo`}
                      loading="lazy"
                      decoding="async"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                ) : undefined
              }
              expanded={
                <div className="flex flex-col gap-6">
                  <p className="text-sm text-black/70 sm:text-base">{product.description}</p>

                  {product.techStack.length > 0 ? (
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-black/40">Stack</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {product.techStack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-black/15 px-3 py-1 text-xs text-black/70"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {(product.liveDemoUrl || product.caseStudyUrl || product.githubUrl) && (
                    <div className="flex flex-wrap gap-5 text-xs font-medium uppercase tracking-[0.2em]">
                      {product.liveDemoUrl ? (
                        <a href={product.liveDemoUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                          Live demo ↗
                        </a>
                      ) : null}
                      {product.caseStudyUrl ? (
                        <a href={product.caseStudyUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                          Case study ↗
                        </a>
                      ) : null}
                      {product.githubUrl ? (
                        <a href={product.githubUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                          GitHub ↗
                        </a>
                      ) : null}
                    </div>
                  )}
                </div>
              }
            />
          ))}
        </HorizontalShowcase>
      )}

      <CtaSection
        prompt={<>Have a system in mind that isn&rsquo;t on this list yet?</>}
        linkHref="/contact"
        linkLabel="Start a conversation"
      />
    </main>
  );
}
