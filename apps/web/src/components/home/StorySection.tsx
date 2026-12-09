import Link from "@/components/transitions/TransitionLink";
import { RevealText } from "@/components/motion/RevealText";

export interface StorySectionData {
  eyebrow: string;
  title: string;
  body: string;
  href?: string;
  linkLabel?: string;
}

export function StorySection({ eyebrow, title, body, href, linkLabel }: StorySectionData) {
  return (
    <section className="relative flex min-h-[85vh] items-center px-6 py-24 sm:px-12 lg:px-24">
      {/* No background scrim - legibility over whatever's behind the text
          comes from a drop-shadow on the text itself instead (see below),
          not a dark wash across the scene. */}
      <div className="max-w-2xl drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
        <span className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">{eyebrow}</span>
        <RevealText
          as="h2"
          text={title}
          mode="word"
          trigger="scroll"
          className="mt-4 font-display text-display-lg font-medium leading-[0.94] tracking-tight text-white"
        />
        <p className="mt-6 max-w-xl text-base leading-relaxed text-white/75">{body}</p>
        {href && linkLabel && (
          <Link
            href={href}
            className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-white/90 transition-colors hover:text-primary"
          >
            {linkLabel}
            <span aria-hidden>→</span>
          </Link>
        )}
      </div>
    </section>
  );
}
