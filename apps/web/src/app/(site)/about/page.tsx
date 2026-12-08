import type { Metadata } from "next";
import { About2Experience } from "@/components/about/About2Experience";

export const metadata: Metadata = {
  title: "About",
  description: "The story, mission, and people behind Haus of Musa.",
};

export default function AboutPage() {
  return <About2Experience />;
}
