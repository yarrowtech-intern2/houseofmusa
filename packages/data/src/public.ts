import type { CareerRole, PaginatedResult, Product, SiteSettings } from "@hausofmusa/types";
import {
  analyticsEventSchema,
  contactSchema,
  type AnalyticsEventInput,
  type ContactInput,
  type ProductQuery,
} from "@hausofmusa/schemas";
import { cleanSearch, pageRange, paginate, raise, type Db } from "./core";
import { fromContactInput, toCareerRole, toProduct } from "./mappers";

/* ---------------------------------------------------------------------------------------------
 * Reads — safe for the anon key; RLS only exposes published rows.
 * ------------------------------------------------------------------------------------------- */

export async function listProducts(
  db: Db,
  query: Partial<Pick<ProductQuery, "page" | "pageSize" | "category" | "search">> = {},
): Promise<PaginatedResult<Product>> {
  const page = { page: query.page ?? 1, pageSize: query.pageSize ?? 20 };
  const [from, to] = pageRange(page);

  let request = db
    .from("products")
    .select("*", { count: "exact" })
    .eq("published", true)
    .order("order", { ascending: true })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (query.category) request = request.eq("category", query.category);
  const search = query.search ? cleanSearch(query.search) : "";
  if (search) {
    request = request.or(`name.ilike.%${search}%,tagline.ilike.%${search}%,description.ilike.%${search}%`);
  }

  const { data, count, error } = await request;
  raise(error);
  return paginate((data ?? []).map(toProduct), count ?? 0, page);
}

/** Returns null when the slug does not exist (or is unpublished). */
export async function getProductBySlug(db: Db, slug: string): Promise<Product | null> {
  const { data, error } = await db.from("products").select("*").eq("slug", slug).eq("published", true).maybeSingle();
  raise(error);
  return data ? toProduct(data) : null;
}

export async function listCareerRoles(db: Db): Promise<CareerRole[]> {
  const { data, error } = await db
    .from("career_roles")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false });
  raise(error);
  return (data ?? []).map(toCareerRole);
}

export async function getCareerRoleBySlug(db: Db, slug: string): Promise<CareerRole | null> {
  const { data, error } = await db
    .from("career_roles")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  raise(error);
  return data ? toCareerRole(data) : null;
}

/** Only the settings rows that exist; callers fall back to their own defaults for the rest. */
export async function getPublicSettings(db: Db): Promise<SiteSettings> {
  const { data, error } = await db.from("settings").select("key, value");
  raise(error);
  const byKey = new Map((data ?? []).map((row: { key: string; value: unknown }) => [row.key, row.value]));
  return {
    homepageContent: byKey.get("homepage-content") as SiteSettings["homepageContent"],
    contactDetails: byKey.get("contact-details") as SiteSettings["contactDetails"],
    galleryFrames: byKey.get("gallery-frames") as SiteSettings["galleryFrames"],
    seo: byKey.get("seo") as SiteSettings["seo"],
    meadowScene: byKey.get("meadow-scene") as SiteSettings["meadowScene"],
  };
}

/* ---------------------------------------------------------------------------------------------
 * Writes — what a signed-out visitor is allowed to do (see the RLS insert policies).
 * ------------------------------------------------------------------------------------------- */

export async function submitContact(db: Db, input: ContactInput): Promise<void> {
  const parsed = contactSchema.parse(input);
  const { error } = await db.from("contacts").insert(fromContactInput(parsed));
  raise(error);
}

export async function trackEvent(db: Db, input: AnalyticsEventInput): Promise<void> {
  const parsed = analyticsEventSchema.parse(input);
  const { error } = await db.from("analytics_events").insert({
    type: parsed.type,
    path: parsed.path,
    meta: parsed.meta ?? null,
  });
  raise(error);
}

// submitApplication (resume/cover-letter upload + application insert) lives
// in src/server.ts, not here — it needs the Node-only Cloudinary SDK, and
// this file is bundled into "use client" components (listProducts etc. are
// called directly from the browser), so it must stay free of server-only,
// secret-holding imports.
