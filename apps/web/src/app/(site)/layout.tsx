import fs from "node:fs";
import path from "node:path";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { SiteNav } from "@/components/layout/SiteNav";
import { ExperienceProvider } from "@/components/experience/ExperienceProvider";
import { getPublicSiteSettings } from "@/lib/siteSettings";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getPublicSiteSettings();
  const hasModel = fs.existsSync(path.join(process.cwd(), "public/models/house.glb"));

  if (!settings.homepageContent || !settings.contactDetails || !settings.meadowScene) {
    throw new Error("Public settings fallback failed");
  }

  return (
    <SmoothScrollProvider>
      <SiteNav />
      <ExperienceProvider
        hasModel={hasModel}
        homepageContent={settings.homepageContent}
        contactDetails={settings.contactDetails}
        meadowScene={settings.meadowScene}
      >
        {children}
      </ExperienceProvider>
    </SmoothScrollProvider>
  );
}
