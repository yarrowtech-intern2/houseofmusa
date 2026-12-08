import type { Metadata } from "next";
import type { PaginatedResult, Product } from "@hausofmusa/types";
import { ProductsExplorer } from "@/components/products/ProductsExplorer";
import { listProducts } from "@hausofmusa/data";
import { CAN_USE_API, getDb } from "@/lib/api";
import { STATIC_PRODUCTS, toPaginatedResult } from "@/lib/staticContent";

export const metadata: Metadata = {
  title: "Products",
  description: "ERP, SaaS, and cloud infrastructure products built by Haus of Musa.",
};

export default async function ProductsPage() {
  const { items: products }: PaginatedResult<Product> = CAN_USE_API
    ? await listProducts(getDb(), { pageSize: 50 }).catch(() => toPaginatedResult(STATIC_PRODUCTS))
    : toPaginatedResult(STATIC_PRODUCTS);

  return (
    <main className="min-h-screen bg-white px-6 py-32 text-black sm:px-12 lg:px-24">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs uppercase tracking-wide text-black/50">Products</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Eight products, one engineering standard.</h1>
        <p className="mt-4 max-w-xl text-base text-black/70">
          ERP systems, SaaS platforms, AI infrastructure, and everything between - each built and maintained by the
          same team.
        </p>

        <div className="mt-12">
          <ProductsExplorer products={products} />
        </div>
      </div>
    </main>
  );
}
