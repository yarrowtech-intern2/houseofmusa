import type { Metadata } from "next";
import type { CareerRole } from "@hausofmusa/types";
import { CareersShowcase } from "@/components/careers/CareersShowcase";
import { listCareerRoles } from "@hausofmusa/data";
import { CAN_USE_API, getDb } from "@/lib/api";
import { STATIC_CAREER_ROLES } from "@/lib/staticContent";

export const metadata: Metadata = {
  title: "Careers",
  description: "Open roles at Haus of Musa.",
};

export default async function CareersPage() {
  const roles: CareerRole[] = CAN_USE_API
    ? await listCareerRoles(getDb()).catch(() => STATIC_CAREER_ROLES)
    : STATIC_CAREER_ROLES;

  return <CareersShowcase roles={roles} />;
}
