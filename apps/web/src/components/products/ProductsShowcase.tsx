"use client";

import { useEffect, useState } from "react";
import Link from "@/components/transitions/TransitionLink";
import type { Product } from "@hausofmusa/types";
import { listProducts } from "@hausofmusa/data";
import { CAN_USE_API, getDb } from "@/lib/api";
import { CATEGORY_LABELS } from "@/lib/productCategories";
import { EditorialHero } from "@/components/editorial/EditorialHero";
import { HorizontalShowcase } from "@/components/editorial/HorizontalShowcase";
import { ExpandableEntry } from "@/components/editorial/ExpandableEntry";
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

      <section className="flex flex-col items-start gap-6 px-6 py-32 sm:px-12 lg:px-24">
        <p className="max-w-xl text-2xl font-semibold tracking-tight text-black sm:text-3xl">
          Have a system in mind that isn&rsquo;t on this list yet?
        </p>
        <Link
          href="/contact"
          className="text-sm font-medium uppercase tracking-[0.2em] text-black underline underline-offset-4"
        >
          Start a conversation
        </Link>
      </section>
    </main>
  );
}
