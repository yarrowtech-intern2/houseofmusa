"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "@/components/transitions/TransitionLink";
import {
  AnimatePresence,
  motion as Motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import type { MotionValue, Variants } from "framer-motion";

const MISSION_IMAGE_SRC =
  process.env.NEXT_PUBLIC_ABOUT_MISSION_IMAGE_URL ||
  "https://images.unsplash.com/photo-1536148935331-408321065b18?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";
const VISION_IMAGE_SRC =
  process.env.NEXT_PUBLIC_ABOUT_VISION_IMAGE_URL ||
  "https://images.unsplash.com/photo-1507206130118-b5907f817163?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";
const PURPOSE_IMAGE_SRC =
  process.env.NEXT_PUBLIC_ABOUT_PURPOSE_IMAGE_URL ||
  "https://images.unsplash.com/photo-1579389083046-e3df9c2b3325?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";
const PRINCIPLES_TOTAL = 3;
const METER_RADIUS = 172;
const TITLE_LINES = ["Building", "Digital", "Legacies."];
const DETAIL_ITEMS = [
  "ERP systems",
  "ML products",
  "Web platforms",
  "Motion-led storytelling",
];
const IDENTITY_LINES = [
  { text: "We engineer", accent: false },
  { text: "platforms,", accent: true },
  { text: "products that scale", accent: false },
];
const PROJECT_HEADLINE_LINES = ["See the work that", "moves ambitious brands"];
const ABOUT_PROJECT_ITEMS = [
  {
    id: "01",
    title: "Yarrowtech",
    subtitle: "Software and ERP Ecosystem",
    description:
      "Intelligent software products, ERP systems, AI applications, and full-stack delivery for modern businesses.",
    cta: "Visit website",
    url: "https://yarrowtech.in",
    tags: ["ERP Systems", "AI Apps", "Full-Stack", "Enterprise"],
  },
  {
    id: "02",
    title: "M8bid",
    subtitle: "Regulated Crowdfunding Platform",
    description:
      "A trusted digital marketplace for founders and investors, designed with strong compliance and campaign flows.",
    cta: "View platform",
    url: "https://sportbit.app",
    tags: ["Crowdfunding", "KYC/AML", "Compliance", "Marketplace"],
  },
  {
    id: "03",
    title: "Hire-Me",
    subtitle: "Subscription HR Infrastructure",
    description:
      "A role-based HR platform for intake, workforce tracking, and compliance operations in one secure system.",
    cta: "Explore product",
    url: "https://fb.yarrowtech.com",
    tags: ["HR Tech", "SaaS", "Workforce", "Compliance"],
  },
  {
    id: "04",
    title: "Art-Block",
    subtitle: "Creator Commerce Network",
    description:
      "A creator-first platform for memberships, direct audience monetization, and analytics-powered growth.",
    cta: "See solution",
    url: "https://myguide.yarrowtech.com",
    tags: ["Creator Platform", "Subscriptions", "Payments", "Analytics"],
  },
  {
    id: "05",
    title: "Green-bar",
    subtitle: "Fresh Grocery Ordering System",
    description:
      "End-to-end commerce for fresh produce with ordering, inventory workflows, and real-time tracking.",
    cta: "View product",
    url: "https://electroniceducare.com",
    tags: ["E-Commerce", "Inventory", "Order Tracking", "Admin Panel"],
  },
  {
    id: "06",
    title: "Better-Pass",
    subtitle: "Social Travel Marketplace",
    description:
      "A social booking network for tour companies, travelers, and creators with discovery plus conversion.",
    cta: "View product",
    url: "https://electroniceducare.com",
    tags: ["Travel Social", "Bookings", "Multi-Role", "Community"],
  },
];
const FOOTER_LINK_GROUPS = [
  {
    title: "Explore",
    items: [
      { label: "Home", to: "/" },
      { label: "About", to: "/about" },
      { label: "Projects", to: "/about#projects" },
      { label: "Careers", to: "/careers" },
    ],
  },
  {
    title: "Focus",
    items: [
      { label: "ERP systems", to: "/about#projects" },
      { label: "AI workflows", to: "/about#projects" },
      { label: "Web platforms", to: "/about#projects" },
      { label: "UI systems", to: "/about#projects" },
    ],
  },
];
const FAQ_ITEMS = [
  {
    id: "01",
    question: "What does Haus of Musa actually build?",
    answer:
      "We design and ship ERP systems, AI-enabled workflows, branded web platforms, and conversion-focused product experiences for businesses that need clarity and scale.",
  },
  {
    id: "02",
    question: "Do you work only on design, or full product delivery too?",
    answer:
      "We work across the full stack. Strategy, interface systems, frontend engineering, backend architecture, and launch support are all part of the delivery model when the project needs it.",
  },
  {
    id: "03",
    question: "Can you modernize an existing business system?",
    answer:
      "Yes. A large part of our work is improving legacy flows, internal dashboards, outdated websites, and operational tools without forcing a complete rebuild when it is unnecessary.",
  },
  {
    id: "04",
    question: "How do projects usually begin?",
    answer:
      "Most engagements start with a focused discovery phase where we map business goals, users, workflows, and technical constraints. That gives us a clear direction before design or engineering begins.",
  },
  {
    id: "05",
    question: "Do you build for long-term growth after launch?",
    answer:
      "Yes. We think beyond release day. Performance improvements, product refinement, analytics-informed iteration, and scalable architecture are part of how we help products grow over time.",
  },
  {
    id: "06",
    question: "How can we start a conversation with your team?",
    answer:
      "If the project needs sharp execution, strong systems thinking, and a premium digital presence, the best next step is to reach out through the contact flow and share the business context.",
  },
];
const PRINCIPLE_ITEMS = [
  {
    id: "01",
    title: "Mission",
    body:
      "To build digital systems that simplify operations, sharpen decision making, and turn ambitious business ideas into reliable products people can trust.",
    cardTitle: "System Thinking",
    cardBody:
      "ERP architecture, workflow automation, and interface systems designed for daily use at scale.",
    imageSrc: MISSION_IMAGE_SRC,
    imageAlt: "Haus of Musa mission visual",
  },
  {
    id: "02",
    title: "Vision",
    body:
      "To shape Haus of Musa into a studio where engineering, interface design, and motion-led storytelling work as one coherent product language.",
    cardTitle: "Brand + Product",
    cardBody:
      "A visual and technical standard that makes every launch feel clear, premium, and memorable.",
    imageSrc: VISION_IMAGE_SRC,
    imageAlt: "Haus of Musa vision visual",
  },
  {
    id: "03",
    title: "Purpose",
    body:
      "To help modern businesses move faster with platforms that remove friction, present the brand with confidence, and create room for long-term growth.",
    cardTitle: "Built To Scale",
    cardBody:
      "Performance-minded delivery across web platforms, AI-enabled tools, and tailored business systems.",
    imageSrc: PURPOSE_IMAGE_SRC,
    imageAlt: "Haus of Musa purpose visual",
  },
];
const smoothEase = [0.22, 1, 0.36, 1] as const;

const sectionStaggerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.12,
    },
  },
};

const sectionItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 36,
    filter: "blur(8px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.8,
      ease: smoothEase,
    },
  },
};

const titleContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const titleLineVariants: Variants = {
  hidden: {
    y: "1.08em",
    opacity: 0,
  },
  visible: {
    y: "0em",
    opacity: 1,
    transition: {
      duration: 0.82,
      ease: smoothEase,
    },
  },
};

function AnimatedTitleLines({ className = "", style, reducedMotion }: { className?: string; style?: React.ComponentProps<typeof Motion.div>["style"]; reducedMotion: boolean }) {
  return (
    <Motion.div
      className={className}
      style={style}
      variants={reducedMotion ? undefined : titleContainerVariants}
      initial={reducedMotion ? false : "hidden"}
      animate={reducedMotion ? undefined : "visible"}
    >
      {TITLE_LINES.map((line, lineIndex) => {
        const isLastLine = lineIndex === TITLE_LINES.length - 1;

        return (
          <span key={line} className="about-hero__title-mask">
            <Motion.span
              className={`about-hero__title-line ${isLastLine ? "about-hero__title-line--last" : ""}`}
              data-text={line}
              variants={reducedMotion ? undefined : titleLineVariants}
            >
              {line}
            </Motion.span>
          </span>
        );
      })}
    </Motion.div>
  );
}

/**
 * Reads the scroll-linked progress motion value directly instead of lifting
 * it into About2Experience's state. Scroll produces ~100 distinct rounded
 * percentages while passing through the principles section; state at the
 * top would re-render the entire (large) page tree on every one of them.
 * Isolating it here means only this short text node re-renders.
 */
function PrinciplesMeterReadout({ progress }: { progress: MotionValue<number> }) {
  const [percent, setPercent] = useState(() => Math.round(progress.get() * 100));

  useMotionValueEvent(progress, "change", (value) => {
    setPercent(Math.max(0, Math.min(100, Math.round(value * 100))));
  });

  return <>{percent}%</>;
}

/** Same isolation principle as above, for the once-a-second footer clock. */
function FooterClock() {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    const updateClock = () =>
      setLabel(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));

    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return <>{label}</>;
}

export function About2Experience() {
  const [locationHash, setLocationHash] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const identityRef = useRef<HTMLElement | null>(null);
  const principlesRef = useRef<HTMLElement | null>(null);
  const projectsRef = useRef<HTMLElement | null>(null);
  const projectsCatalogRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const [activePrinciple, setActivePrinciple] = useState(0);
  const [openFaqId, setOpenFaqId] = useState("01");
  const [isDesktopPinned, setIsDesktopPinned] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(min-width: 961px)").matches
      : true
  );

  const { scrollYProgress } = useScroll({
    container: containerRef,
    target: heroRef,
    offset: ["start start", "end end"],
  });
  const { scrollYProgress: principlesProgress } = useScroll({
    container: containerRef,
    target: principlesRef,
    offset: ["start start", "end end"],
  });
  const { scrollYProgress: projectsProgress } = useScroll({
    container: containerRef,
    target: projectsRef,
    offset: ["start start", "end end"],
  });

  const spring = { stiffness: 120, damping: 24, mass: 0.32 };
  const noMotion = prefersReducedMotion ? 0 : 1;

  const shellY = useSpring(
    useTransform(scrollYProgress, [0, 1], [0, -180 * noMotion]),
    spring
  );
  const shellOpacity = useTransform(scrollYProgress, [0, 0.72, 1], [1, 0.84, 0.16]);

  const titleLeadY = useSpring(
    useTransform(scrollYProgress, [0, 1], [0, -120 * noMotion]),
    spring
  );
  const ghostOpacity = useTransform(scrollYProgress, [0, 0.4, 1], [0.06, 0.14, 0.04]);
  const ghostY = useSpring(
    useTransform(scrollYProgress, [0, 1], [0, -120 * noMotion]),
    spring
  );
  const detailY = useSpring(
    useTransform(scrollYProgress, [0, 1], [0, -52 * noMotion]),
    spring
  );
  const cueY = useSpring(
    useTransform(scrollYProgress, [0, 1], [0, -28 * noMotion]),
    spring
  );
  const identityGlowX = useSpring(cursorX, {
    stiffness: 110,
    damping: 18,
    mass: 0.36,
  });
  const identityGlowY = useSpring(cursorY, {
    stiffness: 110,
    damping: 18,
    mass: 0.36,
  });
  const identityTrailX = useSpring(cursorX, {
    stiffness: 70,
    damping: 16,
    mass: 0.56,
  });
  const identityTrailY = useSpring(cursorY, {
    stiffness: 70,
    damping: 16,
    mass: 0.56,
  });
  const identityCursorX = useSpring(cursorX, {
    stiffness: 260,
    damping: 32,
    mass: 0.18,
  });
  const identityCursorY = useSpring(cursorY, {
    stiffness: 260,
    damping: 32,
    mass: 0.18,
  });
  const principlesMeterProgress = useSpring(principlesProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.32,
  });
  const projectsSweep = useSpring(
    useTransform(projectsProgress, [0, 0.18, 1], [0.14, 0.26, 1]),
    { stiffness: 120, damping: 26, mass: 0.34 }
  );
  const projectsBodyOpacity = useTransform(
    projectsProgress,
    [0.06, 0.22, 1],
    [0, 1, 1]
  );
  const projectsBodyY = useSpring(
    useTransform(projectsProgress, [0, 0.28], [28 * noMotion, 0]),
    spring
  );
  const projectsCardsOpacity = useTransform(
    projectsProgress,
    [0.28, 0.54, 1],
    [0, 1, 1]
  );
  const projectsCardsY = useSpring(
    useTransform(projectsProgress, [0.18, 0.56], [44 * noMotion, 0]),
    spring
  );
  const projectsFillStop = useTransform(
    projectsSweep,
    (value) => `${Math.max(0, Math.min(100, value * 100)).toFixed(3)}%`
  );

  useMotionValueEvent(principlesProgress, "change", (value) => {
    if (value < 0.34) {
      setActivePrinciple(0);
      return;
    }

    if (value < 0.68) {
      setActivePrinciple(1);
      return;
    }

    setActivePrinciple(2);
  });

  useEffect(() => {
    const section = identityRef.current;
    if (!section) {
      return undefined;
    }

    const resetCursor = () => {
      cursorX.set(section.clientWidth * 0.2);
      cursorY.set(section.clientHeight * 0.14);
    };

    resetCursor();
    window.addEventListener("resize", resetCursor);

    return () => {
      window.removeEventListener("resize", resetCursor);
    };
  }, [cursorX, cursorY]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 961px)");
    const syncPinned = () => setIsDesktopPinned(mediaQuery.matches);

    syncPinned();
    mediaQuery.addEventListener?.("change", syncPinned);

    return () => {
      mediaQuery.removeEventListener?.("change", syncPinned);
    };
  }, []);


  useEffect(() => {
    const syncHash = () => setLocationHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  useEffect(() => {
    if (locationHash !== "#projects") {
      return undefined;
    }

    const frameId = window.requestAnimationFrame(() => {
      projectsCatalogRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [locationHash, prefersReducedMotion]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let frameId = 0;
    // Queried once (and on resize) rather than on every scroll frame - the
    // light-band sections don't move within a layout pass, only scroll past.
    let lightBands: HTMLElement[] = [];
    const refreshLightBands = () => {
      lightBands = Array.from(container.querySelectorAll<HTMLElement>(".about-projects, .about-footer"));
    };

    const updateLogoTone = () => {
      window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(() => {
        const probeY = container.scrollTop + 78;
        const isOverLightBand = lightBands.some((band) => probeY >= band.offsetTop && probeY <= band.offsetTop + band.offsetHeight);
        window.dispatchEvent(
          new CustomEvent("hausofmusa:nav-logo-tone", { detail: { overDark: !isOverLightBand } }),
        );
      });
    };

    const handleResize = () => {
      refreshLightBands();
      updateLogoTone();
    };

    refreshLightBands();
    updateLogoTone();
    container.addEventListener("scroll", updateLogoTone, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      window.cancelAnimationFrame(frameId);
      container.removeEventListener("scroll", updateLogoTone);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleIdentityPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion) {
      return;
    }

    const section = identityRef.current;
    if (!section) {
      return;
    }

    const bounds = section.getBoundingClientRect();
    cursorX.set(event.clientX - bounds.left);
    cursorY.set(event.clientY - bounds.top);
  };

  const footerYear = new Date().getFullYear();

  const handleIdentityPointerLeave = () => {
    const section = identityRef.current;
    if (!section) {
      return;
    }

    cursorX.set(section.clientWidth * 0.2);
    cursorY.set(section.clientHeight * 0.14);
  };

  return (
    <div ref={containerRef} className="about-hero-page" data-lenis-prevent>
      <section ref={heroRef} className="about-hero-section">
        <div className="about-hero-sticky">
          <div className="about-hero__background" />

          <div className="about-hero__vignette" />
          <div className="about-hero__grid" />
          <div className="about-hero__noise" />
          <div className="about-hero__crosshair" />

          <Motion.div
            className="about-hero__ghost-word"
            style={{ opacity: ghostOpacity, y: ghostY }}
          >
            HAUS OF MUSA
          </Motion.div>

          <Motion.div
            className="about-hero__shell"
            style={{ y: shellY, opacity: shellOpacity }}
          >
            <div className="about-hero__topbar">
              <div className="about-hero__eyebrow">Haus of Musa // About</div>
              <div className="about-hero__summary">
                Digital systems, branded experiences, and product engineering
                crafted with control.
              </div>
            </div>

            <div className="about-hero__content">
              <div className="about-hero__copy">
                <div className="about-hero__tag">
                  Strategy-led builds for ambitious businesses
                </div>

                <div className="about-hero__title-wrap">
                  <AnimatedTitleLines
                    className="about-hero__title-stack"
                    style={{ y: titleLeadY }}
                    reducedMotion={prefersReducedMotion}
                  />

                </div>
              </div>

              <Motion.div className="about-hero__aside" style={{ y: detailY }}>
                <p className="about-hero__description">
                  Haus of Musa builds ERP platforms, AI-backed products, custom
                  websites, and immersive interfaces that turn complex ideas
                  into confident digital presence.
                </p>

                <ul className="about-hero__details" aria-label="Service focus">
                  {DETAIL_ITEMS.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Motion.div>
            </div>

            <Motion.div className="about-hero__footer" style={{ y: cueY }}>
              <div className="about-hero__footer-copy">
                Architecture / Interface systems / Development / Motion
              </div>
              <div className="about-hero__scroll-cue">Scroll</div>
            </Motion.div>
          </Motion.div>
        </div>
      </section>

      <section
        ref={identityRef}
        className="about-identity"
        onPointerMove={handleIdentityPointerMove}
        onPointerLeave={handleIdentityPointerLeave}
      >
        <div className="about-identity__rings" />
        <div className="about-identity__crosshair" />
        <div className="about-identity__corners" />
        <div className="about-identity__noise" />

        <Motion.div
          className="about-identity__glow"
          style={
            prefersReducedMotion
              ? undefined
              : { left: identityGlowX, top: identityGlowY }
          }
        />

        <Motion.div
          className="about-identity__trail"
          style={
            prefersReducedMotion
              ? undefined
              : { left: identityTrailX, top: identityTrailY }
          }
        />

        <Motion.div
          className="about-identity__cursor"
          style={
            prefersReducedMotion
              ? undefined
              : { left: identityCursorX, top: identityCursorY }
          }
        />

        <Motion.div
          className="about-identity__content"
          variants={sectionStaggerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.35 }}
        >
          <Motion.div
            className="about-identity__eyebrow"
            variants={sectionItemVariants}
          >
            Who are we?
          </Motion.div>

          <div className="about-identity__headline">
            {IDENTITY_LINES.map((line) => (
              <Motion.h2
                key={line.text}
                className={`about-identity__line ${
                  line.accent ? "about-identity__line--accent" : ""
                }`}
                variants={sectionItemVariants}
              >
                {line.text}
              </Motion.h2>
            ))}
          </div>

          <Motion.p
            className="about-identity__body"
            variants={sectionItemVariants}
          >
            Haus of Musa builds ERP systems, AI-enabled products, and
            conversion-focused web experiences that bring clarity to operations,
            stronger brand presence, and room for businesses to grow with
            confidence.
          </Motion.p>

          <Motion.div
            className="about-identity__meta"
            variants={sectionItemVariants}
          >
            ERP / AI workflows / Web platforms / UI systems / Performance-led
            delivery
          </Motion.div>
        </Motion.div>
      </section>

      <section
        ref={principlesRef}
        className={`about-principles ${
          isDesktopPinned ? "about-principles--pinned" : "about-principles--stacked"
        }`}
      >
        <div className="about-principles__sticky">
          <div className="about-principles__split">
            <div className="about-principles__left">
              <div className="about-principles__left-shell">
                <div className="about-principles__meter-layer">
                  <div className="about-principles__meter" aria-hidden="true">
                    <svg
                      className="about-principles__meter-svg"
                      viewBox="0 0 400 400"
                    >
                      <circle
                        className="about-principles__meter-track"
                        cx="200"
                        cy="200"
                        r={METER_RADIUS}
                      />
                      <Motion.circle
                        className="about-principles__meter-progress"
                        cx="200"
                        cy="200"
                        r={METER_RADIUS}
                        pathLength="1"
                        style={{ pathLength: principlesMeterProgress }}
                      />
                    </svg>

                    <div className="about-principles__meter-ticks" />

                    <div className="about-principles__meter-copy">
                      <div className="about-principles__meter-step">
                        [{String(activePrinciple + 1).padStart(2, "0")}] / [
                        {String(PRINCIPLES_TOTAL).padStart(2, "0")}]
                      </div>
                      <div className="about-principles__meter-value">
                        <PrinciplesMeterReadout progress={principlesMeterProgress} />
                      </div>
                      <div className="about-principles__meter-label">
                        reading progress
                      </div>
                    </div>
                  </div>
                </div>

                <div className="about-principles__scan" />

                <Motion.div
                  className="about-principles__visual"
                  animate={{
                    opacity: activePrinciple === 0 ? 1 : 0,
                    scale: activePrinciple === 0 ? 1 : 1.04,
                  }}
                  transition={{ duration: 0.45, ease: smoothEase }}
                >
                  <div className="about-principles__visual-media">
                    <img
                      className="about-principles__visual-image"
                      src={MISSION_IMAGE_SRC}
                      alt="Haus of Musa mission visual"
                      loading="lazy"
                    />
                  </div>
                </Motion.div>

                <Motion.div
                  className="about-principles__visual"
                  animate={{
                    opacity: activePrinciple === 1 ? 1 : 0,
                    scale: activePrinciple === 1 ? 1 : 1.04,
                  }}
                  transition={{ duration: 0.45, ease: smoothEase }}
                >
                  <div className="about-principles__visual-media">
                    <img
                      className="about-principles__visual-image"
                      src={VISION_IMAGE_SRC}
                      alt="Haus of Musa vision visual"
                      loading="lazy"
                    />
                  </div>
                </Motion.div>

                <Motion.div
                  className="about-principles__visual"
                  animate={{
                    opacity: activePrinciple === 2 ? 1 : 0,
                    scale: activePrinciple === 2 ? 1 : 1.04,
                  }}
                  transition={{ duration: 0.45, ease: smoothEase }}
                >
                  <div className="about-principles__visual-media">
                    <img
                      className="about-principles__visual-image"
                      src={PURPOSE_IMAGE_SRC}
                      alt="Haus of Musa purpose visual"
                      loading="lazy"
                    />
                  </div>
                </Motion.div>

                <div className="about-principles__left-copy">
                  <div className="about-principles__kicker">
                    Guiding principles
                  </div>
                  <h2 className="about-principles__display">Our Direction</h2>
                </div>
              </div>
            </div>

            <div className="about-principles__right">
              <div className="about-principles__stack">
                {PRINCIPLE_ITEMS.map((item) => (
                  <article
                    key={item.id}
                    className={[
                      "about-principles__stack-item",
                      activePrinciple === Number(item.id) - 1 ? "is-active" : "",
                      activePrinciple > Number(item.id) - 1 ? "is-complete" : "",
                      activePrinciple < Number(item.id) - 1 ? "is-upcoming" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <div className="about-principles__stack-head">
                      <div className="about-principles__stack-index">
                        [{item.id}]
                      </div>
                      <div className="about-principles__stack-copy">
                        <h3 className="about-principles__stack-title">
                          {item.title}
                        </h3>

                        <div className="about-principles__stack-content">
                          <p className="about-principles__stack-body">
                            {item.body}
                          </p>

                          <div className="about-principles__stack-note">
                            {item.cardTitle} / {item.cardBody}
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        ref={projectsRef}
        className="about-showcase about-showcase--pinned"
      >
        <div className="about-showcase__sticky">
          <Motion.div
            className="about-showcase__frame"
            style={{ "--about-showcase-fill": projectsFillStop } as React.ComponentProps<typeof Motion.div>["style"]}
          >
            <div className="about-showcase__ticks" aria-hidden="true" />

            <Motion.div
              className="about-showcase__fill"
              style={{ scaleX: projectsSweep }}
            />

            <div className="about-showcase__noise" aria-hidden="true" />

            <div className="about-showcase__content">
              <Motion.div
                className="about-showcase__eyebrow"
                style={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: projectsBodyOpacity, y: projectsBodyY }
                }
              >
                Selected projects
              </Motion.div>

              <div className="about-showcase__headline-stack">
                <div className="about-showcase__headline">
                  {PROJECT_HEADLINE_LINES.map((line) => (
                    <div key={line} className="about-showcase__headline-line">
                      {line}
                    </div>
                  ))}
                </div>
              </div>

              <Motion.div
                className="about-showcase__intro"
                style={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: projectsBodyOpacity, y: projectsBodyY }
                }
              >
                <p className="about-showcase__body">
                  From ERP ecosystems to commerce platforms and travel-led
                  marketplaces, we build products that turn operational
                  complexity into clear, memorable user experiences.
                </p>

                <div className="about-showcase__meta">
                  Product strategy / interface systems / frontend engineering /
                  conversion-led delivery
                </div>
              </Motion.div>

              <Motion.div
                className="about-showcase__footer"
                style={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: projectsCardsOpacity, y: projectsCardsY }
                }
              >
                <div className="about-showcase__footer-copy">
                  Explore the full catalogue of launches, systems, and digital
                  products built by Haus of Musa.
                </div>
                {/* <Link className="about-showcase__cta" to="/projects">
                  View projects
                </Link> */}
              </Motion.div>
            </div>
          </Motion.div>
        </div>
      </section>

      <section
        ref={projectsCatalogRef}
        id="projects"
        className="about-projects"
      >
        <Motion.div
          className="about-projects__intro"
          variants={sectionStaggerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.22 }}
        >
          <Motion.div
            className="about-projects__label"
            variants={sectionItemVariants}
          >
            Project showcase
          </Motion.div>
          <div className="about-projects__intro-grid">
            <Motion.h2
              className="about-projects__title"
              variants={sectionItemVariants}
            >
              Our products.
            </Motion.h2>
            <Motion.div
              className="about-projects__intro-copy"
              variants={sectionItemVariants}
            >
              <div className="about-projects__kicker">
                Introducing six Haus of Musa launches:
              </div>
              <p className="about-projects__summary">
                ERP platforms. Commerce systems. Creator networks. HR tools.
                Travel products. Built for businesses that need structure,
                conversion, and long-term scale.
              </p>
            </Motion.div>
          </div>
        </Motion.div>

        <Motion.div
          className="about-projects__grid"
        >
          {ABOUT_PROJECT_ITEMS.map((project, index) => (
            <Motion.article
              key={project.id}
              className="about-projects__card"
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 34, clipPath: "inset(18% 0 0 0)" }
              }
              whileInView={
                prefersReducedMotion
                  ? undefined
                  : { opacity: 1, y: 0, clipPath: "inset(0% 0 0 0)" }
              }
              viewport={{ root: containerRef, once: true, amount: 0.28 }}
              transition={{
                duration: 0.68,
                delay: index * 0.055,
                ease: smoothEase,
              }}
            >
              <div className="about-projects__card-head">
                <div className="about-projects__index">[{project.id}]</div>
                <div className="about-projects__marker" aria-hidden="true" />
              </div>

              <div className="about-projects__body">
                <h3 className="about-projects__name">{project.title}</h3>
                <div className="about-projects__subtitle">
                  {project.subtitle}
                </div>
                <p className="about-projects__description">
                  {project.description}
                </p>

                <div
                  className="about-projects__module"
                  aria-label={`${project.title} tags`}
                >
                  <div className="about-projects__module-label">Focus areas</div>
                  <div className="about-projects__tags">
                    {project.tags.map((tag) => (
                      <span
                        key={`${project.id}-${tag}`}
                        className="about-projects__tag"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <a
                className="about-projects__cta"
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{project.cta}</span>
                <span aria-hidden="true">-&gt;</span>
              </a>
            </Motion.article>
          ))}
        </Motion.div>
      </section>

      <section className="about-faq">
        <Motion.div
          className="about-faq__intro"
          variants={sectionStaggerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.28 }}
        >
          <Motion.div className="about-faq__label" variants={sectionItemVariants}>
            Useful information
          </Motion.div>
          <Motion.h2 className="about-faq__title" variants={sectionItemVariants}>
            FAQ
          </Motion.h2>
          <Motion.p className="about-faq__summary" variants={sectionItemVariants}>
            If you are evaluating Haus of Musa for a product, platform, or
            systems-focused engagement, these are the questions that usually
            come up first.
          </Motion.p>
        </Motion.div>

        <Motion.div
          className="about-faq__list"
          variants={sectionStaggerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.14 }}
        >
          {FAQ_ITEMS.map((item) => {
            const isOpen = openFaqId === item.id;

            return (
              <Motion.article
                key={item.id}
                className={`about-faq__item ${isOpen ? "is-open" : ""}`}
                variants={sectionItemVariants}
              >
                <button
                  type="button"
                  className="about-faq__trigger"
                  onClick={() =>
                    setOpenFaqId((currentId) =>
                      currentId === item.id ? "" : item.id
                    )
                  }
                  aria-expanded={isOpen}
                >
                  <span className="about-faq__index">[{item.id}]</span>
                  <span className="about-faq__question">{item.question}</span>
                  <span className="about-faq__icon" aria-hidden="true">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <Motion.div
                      key="content"
                      className="about-faq__answer-wrap"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: smoothEase }}
                    >
                      <div className="about-faq__answer-shell">
                        <p className="about-faq__answer">{item.answer}</p>
                      </div>
                    </Motion.div>
                  ) : null}
                </AnimatePresence>
              </Motion.article>
            );
          })}
        </Motion.div>
      </section>

      <footer className="about-footer">
        <Motion.div
          className="about-footer__grid"
          variants={sectionStaggerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          <Motion.div
            className="about-footer__contact"
            variants={sectionItemVariants}
          >
            <div className="about-footer__eyebrow">Project inquiries</div>
            <a
              className="about-footer__contact-link"
              href="mailto:official@houseofmusa.co.in"
            >
              official@houseofmusa.co.in
            </a>

            <div className="about-footer__eyebrow">Build with us</div>
            <p className="about-footer__contact-copy">
              ERP systems, AI-enabled products, branded web platforms, and
              long-term digital infrastructure for ambitious teams.
            </p>
          </Motion.div>

          <Motion.div
            className="about-footer__identity"
            variants={sectionItemVariants}
          >
            <div className="about-footer__badge">Haus of Musa</div>
            <h2 className="about-footer__headline">
              Systems with precision.
              <br />
              Brands with presence.
            </h2>
          </Motion.div>

          <Motion.div
            className="about-footer__nav"
            variants={sectionItemVariants}
          >
            {FOOTER_LINK_GROUPS.map((group) => (
              <div key={group.title} className="about-footer__nav-group">
                <div className="about-footer__eyebrow">{group.title}</div>
                <div className="about-footer__nav-list">
                  {group.items.map((item) => (
                    <Link
                      key={`${group.title}-${item.label}`}
                      className="about-footer__nav-link"
                      href={item.to}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </Motion.div>
        </Motion.div>

        <Motion.div
          className="about-footer__wordmark-wrap"
          initial={{ opacity: 0, y: 42 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: smoothEase }}
        >
          <div className="about-footer__wordmark">Haus of Musa</div>
        </Motion.div>

        <div className="about-footer__meta">
          <div className="about-footer__meta-item">
            ©{footerYear} Haus of Musa. All rights reserved.
          </div>
          <div className="about-footer__meta-item">
            Designed for bold product systems.
          </div>
          <div className="about-footer__meta-item">
            <FooterClock />
          </div>
        </div>

        <div className="about-footer__scale" aria-hidden="true" />
      </footer>
    </div>
  );
}


