"use client";

import Link from "@/components/transitions/TransitionLink";
import type { ContactDetails, HomepageContent } from "@hausofmusa/types";
import { Button } from "@hausofmusa/ui";
import { InteractiveHeroTitle } from "@/components/motion/InteractiveHeroTitle";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { BookConsultationButton } from "@/components/contact/BookConsultationButton";

export function HeroOverlay({
  content,
  contactDetails,
}: {
  content: HomepageContent;
  contactDetails?: ContactDetails;
}) {
  return (
    // inset-0 (not just bottom-anchored) so mobile can spread the title up
    // near the header and the subtitle/CTAs down near the bottom via
    // justify-between - sm:justify-end collapses that back into the single
    // bottom-anchored stack this always was on tablet/desktop.
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-between gap-8 px-6 pb-20 text-center sm:justify-end sm:pb-28">
      {/* w-full: a flex item without an explicit width shrink-wraps - and
          because this title's max-content width (one unbroken line) is
          wider than the viewport, shrink-to-fit expanded it past the right
          edge instead of clamping to the available space and wrapping.
          text-left/sm:text-center is scoped to just this block - only the
          title moves left; the subtitle/CTAs below keep the parent's
          original centered items-center/text-center, untouched. */}
      <div className="w-full text-left sm:text-center">
        <InteractiveHeroTitle
          text={content.heroTitle}
          // Onest semibold instead of the Azonix display face - also handed
          // to the WebGL liquid-mesh variant (desktop, hover-capable
          // pointers only) so that swap stays visually consistent with the
          // plain revealed heading instead of reverting to Azonix/400.
          fontFamily="Onest"
          fontWeight={600}
          // Mobile: bigger, tighter-leading, crisp (no blur) title at 30%
          // white, with mix-blend-difference so it self-inverts against
          // whatever's directly behind it - dark patches of the scene read
          // light text, light patches (the bright sky) read dark text,
          // automatically, without tracking the scene's actual colors. pt-16
          // clears the fixed header. sm: reverts all of this to the original
          // solid, crisp, centered, clamp-sized title untouched.
          className="font-sans pt-16 text-[clamp(3rem,16vw,4.5rem)] font-semibold leading-[0.88] tracking-tight text-white/30 mix-blend-difference sm:pt-0 sm:text-[clamp(3.5rem,8vw,9rem)] sm:leading-[0.95] sm:text-white sm:mix-blend-normal"
        />
      </div>
      <div className="flex flex-col items-center gap-8">
        <p className="pointer-events-none max-w-xl text-balance font-sans text-base text-white/80 sm:text-lg">
          {content.heroSubtitle}
        </p>
        <div className="pointer-events-auto flex w-full max-w-56 flex-col items-center gap-4 sm:w-auto sm:max-w-none sm:flex-row">
          <MagneticButton className="w-full sm:w-auto">
            <BookConsultationButton
              label={content.primaryCtaLabel}
              contactDetails={contactDetails}
              className="h-11 w-full px-6 text-sm sm:h-14 sm:w-auto sm:px-8 sm:text-base"
            />
          </MagneticButton>
          <MagneticButton className="w-full sm:w-auto">
            <Button size="lg" variant="glass" className="h-11 w-full px-6 text-sm sm:h-14 sm:w-auto sm:px-8 sm:text-base" asChild>
              <Link href={content.secondaryCtaHref}>{content.secondaryCtaLabel}</Link>
            </Button>
          </MagneticButton>
        </div>
      </div>
    </div>
  );
}
