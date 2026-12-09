import type { GalleryProduct } from "./types";

// Ported directly from the original gallerytest.html prototype. Stage 3
// replaces this with real data (admin Gallery Frames settings joined with
// real Products records) - kept here as the static fallback for when that
// data is unavailable, same pattern as lib/staticContent.ts elsewhere.
export const GALLERY_PRODUCTS_FALLBACK: GalleryProduct[] = [
  {
    slug: "eec",
    name: "EEC",
    tagline: "Electronic Educare",
    description:
      "A digital platform for educational institutions, built to simplify the everyday administrative work behind running a school.",
    category: "EdTech",
    url: "https://eecdemo.vercel.app/",
    image: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796809428/EEC_szwm17.webp",
    color: "#4A7FE0",
  },
  {
    slug: "esportm",
    name: "Esportm",
    tagline: "AI-powered sports management system",
    description:
      "Esportm brings AI-assisted tools to sports organizations, helping teams and venues manage operations, scheduling, and performance in one place.",
    category: "Sports Tech",
    url: "https://esport-m-demo.vercel.app/",
    image: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796809427/esportm_p25ooe.webp",
    color: "#2FA86B",
  },
  {
    slug: "eretailms",
    name: "Eretailms",
    tagline: "AI-based retail management system",
    description:
      "Eretailms gives retail businesses an AI-assisted system for managing inventory, sales, and day-to-day store operations.",
    category: "Retail Tech",
    url: "https://eretailmsdemo.netlify.app/",
    image: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796809428/Eretailms_ng0gzk.webp",
    color: "#E0923C",
  },
  {
    slug: "efnbmms",
    name: "Efnbmms",
    tagline: "AI-based restaurant management system",
    description: "Efnbmms helps restaurants run their floor, kitchen, and orders through a single AI-assisted management system.",
    category: "F&B Tech",
    url: "https://fnb-demo.onrender.com/",
    image: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796809428/Efnbmms_ikehvn.webp",
    color: "#D9634B",
  },
  {
    slug: "thebetterpass",
    name: "The Better Pass",
    tagline: "Travelling portal",
    description: "The Better Pass is a travel portal built to make planning and booking trips simpler for everyday travellers.",
    category: "Travel",
    url: "https://thebetterpass.com/",
    image: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796809427/Tbp_kc825j.webp",
    color: "#2BA8A0",
  },
  {
    slug: "matebid",
    name: "Matebid",
    tagline: "Funding platform",
    description: "Matebid connects people and ideas with funding, built as a platform for raising and managing capital.",
    category: "FinTech",
    url: "https://www.matebid.com/",
    image: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796809427/Matebid_jwddqz.webp",
    color: "#6B5FD6",
  },
  {
    slug: "edifyeight",
    name: "Edifyeight",
    tagline: "Learning platform",
    description: "Edifyeight is a learning platform designed to make structured education and training accessible online.",
    category: "EdTech",
    url: "https://edifyeight.com/",
    image: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796809427/edify8_mhqily.webp",
    color: "#3E5FCB",
  },
  {
    slug: "yarrowtech",
    name: "Yarrow Tech",
    tagline: "IT services",
    description:
      "Yarrow Tech is the IT services practice behind these products: software engineering, infrastructure, and technical delivery for clients.",
    category: "IT Services",
    url: "https://yarrowtech.in/",
    image: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796809428/yt_ghhyfo.webp",
    color: "#2B2B38",
  },
  {
    slug: "ceoagent",
    name: "CeoAgent",
    tagline: "AI agent for automating tasks",
    description: "CeoAgent is an AI agent built to take on and automate the day-to-day tasks that run a business.",
    category: "AI Agent",
    url: "https://ceoagent.onrender.com/",
    image: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796809427/ceoagent_h2hk0v.webp",
    color: "#9A9AA0",
  },
  {
    slug: "webagent",
    name: "Webagent",
    tagline: "AI agent for automating web tasks",
    description: "Webagent is an AI agent built to browse, fill out forms, and complete web-based tasks on its own.",
    category: "AI Agent",
    url: null,
    comingSoon: true,
    image: "https://res.cloudinary.com/dc3qprub3/image/upload/v1796809427/webagent_vpctw3.webp",
    color: "#9A9AA0",
  },
];
