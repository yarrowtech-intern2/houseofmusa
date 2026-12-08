export interface GalleryProduct {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  url: string | null;
  comingSoon?: boolean;
  image?: string;
  color: string;
}

export type GalleryViewMode = "gallery" | "list" | "project";

export interface ScreenRect {
  left: number;
  top: number;
  width: number;
  height: number;
}
