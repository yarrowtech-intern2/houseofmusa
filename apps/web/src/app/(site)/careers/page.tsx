import type { Metadata } from "next";
import type { CareerRole } from "@hausofmusa/types";
import { CareersListClient } from "@/components/careers/CareersListClient";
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

  return (
    <main className="min-h-screen bg-white px-6 py-32 text-black sm:px-12 lg:px-24">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs uppercase tracking-wide text-black/50">Careers</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Join the team building it.</h1>
        <p className="mt-4 max-w-xl text-base text-black/70">
          We are a small team doing enterprise-grade work - no ticket queues, no bait-and-switch to junior staff
          after the pitch.
        </p>

        <CareersListClient roles={roles} />
      </div>
    </main>
  );
}
