"use client";

import { useEffect, useState } from "react";
import Link from "@/components/transitions/TransitionLink";
import type { CareerRole } from "@hausofmusa/types";
import { listCareerRoles } from "@hausofmusa/data";
import { CAN_USE_API, getDb } from "@/lib/api";
import { EMPLOYMENT_TYPE_LABELS } from "@/lib/careerLabels";

export function CareersListClient({ roles }: { roles: CareerRole[] }) {
  const [liveRoles, setLiveRoles] = useState(roles);

  useEffect(() => {
    setLiveRoles(roles);
  }, [roles]);

  useEffect(() => {
    if (!CAN_USE_API) return;

    let cancelled = false;

    listCareerRoles(getDb())
      .then((items) => {
        if (!cancelled) setLiveRoles(items);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mt-16 divide-y divide-black/10 border-y border-black/10">
      {liveRoles.length === 0 ? (
        <p className="py-10 text-sm text-black/50">
          No open roles right now - check back soon, or visit the admin dashboard to publish some.
        </p>
      ) : (
        liveRoles.map((role) => (
          <Link
            key={role.slug}
            href={`/careers/${role.slug}`}
            className="flex flex-col gap-1 py-6 text-black sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h2 className="text-lg font-semibold underline">{role.title}</h2>
              <p className="mt-1 text-sm text-black/50">
                {role.department} - {role.location}
              </p>
            </div>
            <span className="text-xs text-black/50">{EMPLOYMENT_TYPE_LABELS[role.employmentType]}</span>
          </Link>
        ))
      )}
    </div>
  );
}
