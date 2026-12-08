"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "@/components/transitions/TransitionLink";
import type { Product, ProjectType } from "@hausofmusa/types";
import { Input } from "@hausofmusa/ui";
import { listProducts } from "@hausofmusa/data";
import { CAN_USE_API, getDb } from "@/lib/api";
import { CATEGORY_LABELS } from "@/lib/productCategories";

export function ProductsExplorer({ products }: { products: Product[] }) {
  const [liveProducts, setLiveProducts] = useState(products);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<ProjectType | "all">("all");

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

  const categories = useMemo(() => {
    const present = new Set(liveProducts.map((p) => p.category));
    return (Object.keys(CATEGORY_LABELS) as ProjectType[]).filter((c) => present.has(c));
  }, [liveProducts]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return liveProducts.filter((product) => {
      const matchesCategory = category === "all" || product.category === category;
      const matchesSearch =
        query === "" ||
        product.name.toLowerCase().includes(query) ||
        product.tagline.toLowerCase().includes(query) ||
        product.techStack.some((t) => t.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });
  }, [liveProducts, search, category]);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products…"
          aria-label="Search products"
          className="h-auto w-full max-w-xs rounded-none border-0 border-b border-black/30 bg-white px-0 py-2 text-black backdrop-blur-none focus-visible:outline-none focus-visible:ring-0 focus-visible:border-black"
        />
        <div className="flex flex-wrap gap-4 text-xs uppercase tracking-wide">
          <button
            onClick={() => setCategory("all")}
            className={category === "all" ? "text-black underline" : "text-black/50"}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={category === c ? "text-black underline" : "text-black/50"}
            >
              {CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-16 text-sm text-black/50">No products match that search.</p>
      ) : (
        <ul className="mt-10 flex flex-col divide-y divide-black/10 border-t border-black/10">
          {filtered.map((product) => (
            <li key={product.slug} className="py-6">
              <Link href={`/products/${product.slug}`} className="text-lg font-semibold text-black underline">
                {product.name}
              </Link>
              <p className="mt-1 text-sm text-black/50">{CATEGORY_LABELS[product.category] ?? product.category}</p>
              <p className="mt-2 text-sm text-black/70">{product.tagline}</p>
              {product.techStack.length > 0 && (
                <p className="mt-2 text-xs text-black/50">{product.techStack.join(", ")}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
