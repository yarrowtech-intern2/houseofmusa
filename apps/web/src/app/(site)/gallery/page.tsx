import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Project Gallery",
  description: "Walk through a first-person 3D gallery of the products Haus of Musa has built.",
};

// Body content for this route is supplied by ExperienceProvider (in the
// (site) layout) based on pathname, not by this file — the persistent
// Canvas + gallery DOM chrome live there so they can survive navigation
// to/from "/" without remounting. This file exists purely so "/gallery" is
// a real route segment (metadata, static export output).
export default function GalleryPage() {
  return null;
}
