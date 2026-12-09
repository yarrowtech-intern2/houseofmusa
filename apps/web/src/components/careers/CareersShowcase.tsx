"use client";

import { useEffect, useState } from "react";
import type { CareerRole } from "@hausofmusa/types";
import { listCareerRoles } from "@hausofmusa/data";
import { CAN_USE_API, getDb } from "@/lib/api";
import { EMPLOYMENT_TYPE_LABELS } from "@/lib/careerLabels";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@hausofmusa/ui";
import { EditorialHero } from "@/components/editorial/EditorialHero";
import { HorizontalShowcase } from "@/components/editorial/HorizontalShowcase";
import { ExpandableEntry } from "@/components/editorial/ExpandableEntry";
import { ApplicationForm } from "@/components/careers/ApplicationForm";
import { NeonScrollLight } from "@/components/motion/NeonScrollLight";

export function CareersShowcase({ roles }: { roles: CareerRole[] }) {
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
    <main className="min-h-screen bg-[#dedede] text-black">
      <NeonScrollLight />
      <EditorialHero
        eyebrow="Careers"
        ghostWord="Careers"
        title="Join the team building it."
        description="We are a small team doing enterprise-grade work - no ticket queues, no bait-and-switch to junior staff after the pitch."
      />

      {liveRoles.length === 0 ? (
        <p className="px-6 pb-32 text-sm text-black/50 sm:px-12 lg:px-24">
          No open roles right now - check back soon, or visit the admin dashboard to publish some.
        </p>
      ) : (
        <HorizontalShowcase>
          {liveRoles.map((role, index) => (
            <ExpandableEntry
              key={role.slug}
              index={String(index + 1).padStart(2, "0")}
              eyebrow={`${role.department} — ${role.location} — ${EMPLOYMENT_TYPE_LABELS[role.employmentType]}`}
              title={role.title}
              summary={role.description}
              revealDelay={Math.min(index * 0.06, 0.4)}
              className="relative z-10 w-[82vw] sm:w-[60vw] lg:w-[30rem]"
              expanded={
                <div className="flex flex-col gap-6">
                  <p className="text-sm text-black/70 sm:text-base">{role.description}</p>

                  {role.responsibilities.length > 0 ? (
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-black/40">Responsibilities</p>
                      <ul className="mt-3 flex flex-col gap-2 text-sm text-black/70">
                        {role.responsibilities.map((item) => (
                          <li key={item} className="flex gap-2">
                            <span aria-hidden="true" className="text-black/30">
                              -
                            </span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {role.requirements.length > 0 ? (
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-black/40">Requirements</p>
                      <ul className="mt-3 flex flex-col gap-2 text-sm text-black/70">
                        {role.requirements.map((item) => (
                          <li key={item} className="flex gap-2">
                            <span aria-hidden="true" className="text-black/30">
                              -
                            </span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  <Dialog>
                    <DialogTrigger asChild>
                      <button
                        type="button"
                        className="mt-2 w-fit rounded-full bg-black px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-white transition-opacity hover:opacity-80"
                      >
                        Apply for this role
                      </button>
                    </DialogTrigger>
                    <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
                      <DialogTitle>{role.title}</DialogTitle>
                      <DialogDescription>
                        {role.department} - {role.location} - {EMPLOYMENT_TYPE_LABELS[role.employmentType]}
                      </DialogDescription>
                      <div className="mt-6">
                        <ApplicationForm roleId={role._id} roleTitle={role.title} />
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              }
            />
          ))}
        </HorizontalShowcase>
      )}

      <section className="flex flex-col items-start gap-6 px-6 py-32 sm:px-12 lg:px-24">
        <p className="max-w-xl text-2xl font-semibold tracking-tight text-black sm:text-3xl">
          Don&rsquo;t see a role that fits? We still want to hear from you.
        </p>
        <a
          href="mailto:hello@hausofmusa.com"
          className="text-sm font-medium uppercase tracking-[0.2em] text-black underline underline-offset-4"
        >
          hello@hausofmusa.com
        </a>
      </section>
    </main>
  );
}
