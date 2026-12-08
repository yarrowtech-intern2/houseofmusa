import type { Metadata } from "next";
import type { PaginatedResult, Product } from "@hausofmusa/types";
import { ProductsShowcase } from "@/components/products/ProductsShowcase";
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

  return <ProductsShowcase products={products} />;
}
