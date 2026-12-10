import { fromProductInput } from "../src/mappers";
import { getAdminClient } from "./lib";

/**
 * Real client products (see public/poster/links.md for the source list of
 * names and live URLs) — category/order/featured are still loose buckets
 * since these products predate the category taxonomy; techStack is left
 * empty rather than guessed, since we don't have authoritative stack info
 * per client project.
 */
const PRODUCTS = [
  {
    slug: "eec",
    name: "EEC",
    tagline: "Electronic Educare",
    description:
      "A digital platform for educational institutions, built to simplify the everyday administrative work behind running a school.",
    category: "erp",
    techStack: [],
    coverImage: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796889101/eec_fsw2bj.jpg",
    liveDemoUrl: "https://eecdemo.vercel.app/",
    featured: true,
    order: 0,
  },
  {
    slug: "esportm",
    name: "Esportm",
    tagline: "AI-powered sports management system",
    description:
      "Esportm brings AI-assisted tools to sports organizations, helping teams and venues manage operations, scheduling, and performance in one place.",
    category: "saas",
    techStack: [],
    coverImage: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796889103/esportm_meljle.png",
    liveDemoUrl: "https://esport-m-demo.vercel.app/",
    featured: true,
    order: 1,
  },
  {
    slug: "matebid",
    name: "Matebid",
    tagline: "Funding platform",
    description: "Matebid connects people and ideas with funding, built as a platform for raising and managing capital.",
    category: "enterprise-software",
    techStack: [],
    coverImage: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796889104/final_qo0zft.png",
    liveDemoUrl: "https://www.matebid.com/",
    featured: false,
    order: 2,
  },
  {
    slug: "yarrowtech",
    name: "Yarrow Tech",
    tagline: "IT services",
    description:
      "Yarrow Tech is the IT services practice behind these products: software engineering, infrastructure, and technical delivery for clients.",
    category: "custom-software",
    techStack: [],
    coverImage: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796889100/yt_ub6vgo.png",
    liveDemoUrl: "https://yarrowtech.in/",
    featured: false,
    order: 3,
  },
  {
    slug: "ceoagent",
    name: "CeoAgent",
    tagline: "AI agent for automating tasks",
    description: "CeoAgent is an AI agent built to take on and automate the day-to-day tasks that run a business.",
    category: "ai-infrastructure",
    techStack: [],
    coverImage: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796889100/ceoagent_v7owmv.png",
    liveDemoUrl: "https://ceoagent.onrender.com/",
    featured: true,
    order: 4,
  },
  {
    slug: "eretailms",
    name: "Eretailms",
    tagline: "AI-based retail management system",
    description: "Eretailms gives retail businesses an AI-assisted system for managing inventory, sales, and day-to-day store operations.",
    category: "digital-transformation",
    techStack: [],
    coverImage: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796889103/erms_i6rzkc.png",
    liveDemoUrl: "https://eretailmsdemo.netlify.app/",
    featured: false,
    order: 5,
  },
  {
    slug: "thebetterpass",
    name: "The Better Pass",
    tagline: "Travelling portal",
    description: "The Better Pass is a travel portal built to make planning and booking trips simpler for everyday travellers.",
    category: "cloud-solutions",
    techStack: [],
    coverImage: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796889102/tbp_rwq2ud.jpg",
    liveDemoUrl: "https://thebetterpass.com/",
    featured: false,
    order: 6,
  },
  {
    slug: "edifyeight",
    name: "Edifyeight",
    tagline: "Learning platform",
    description: "Edifyeight is a learning platform designed to make structured education and training accessible online.",
    category: "web-mobile",
    techStack: [],
    coverImage: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796889100/edify8_phkxia.png",
    liveDemoUrl: "https://edifyeight.com/",
    featured: false,
    order: 7,
  },
] as const;

async function main() {
  const db = getAdminClient();

  const rows = PRODUCTS.map((product) => ({
    ...fromProductInput({ ...product, techStack: [...product.techStack] }),
    published: true,
  }));
  const { error } = await db.from("products").upsert(rows, { onConflict: "slug" });
  if (error) throw error;

  console.log(`[seed] ${PRODUCTS.length} products ready`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
