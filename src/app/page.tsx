"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Activity, Shield, Brain, Zap, Target, Briefcase, Send, MessageCircle } from "lucide-react";
import Image from "next/image";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// Placeholders — replace with the academy's real WhatsApp/phone number before launch.
const WHATSAPP_NUMBER = "21600000000";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hi MFI, I'd like to book a trial session for my player."
)}`;
const PHONE_DISPLAY = "+216 00 000 000";

const NAV_PHASES = ["Overview", "Assessment", "Engine", "Apply"] as const;
// Timeline time (seconds, before scrub-mapping) at which each phase finishes arriving —
// matches the tween start/duration values in the cinematic ScrollTrigger timeline below.
const PHASE_TIMES = [0, 4, 16.5, 23];

const AGE_GROUPS = ["U6-U9", "U10-U13", "U14-U17", "Pro Pathway"] as const;

const METRICS = [
  { icon: Activity, title: "Physical", value: 94, desc: "Elite output bounds. Anaerobic endurance & sprint capacity mapping." },
  { icon: Brain, title: "Cognitive", value: 88, desc: "Decision temporal sync. Spatial mapping and reactive agility." },
  { icon: Shield, title: "Tactical", value: 91, desc: "Spatial awareness matrix. Defense lines & off-ball motion." },
  { icon: Target, title: "Technical", value: 96, desc: "Precision biomechanics. Passing vectors and striking form." },
  { icon: Zap, title: "Psychological", value: 89, desc: "Resilience threshold. Pressure handling under acute stress." },
  { icon: Briefcase, title: "Professional", value: 93, desc: "Discipline and conduct. Training adherence integration." },
] as const;

const RADAR_POINTS: [number, number][] = [
  [0, -140], [110, -60], [90, 80], [0, 120], [-120, 60], [-80, -80],
];
const RADAR_AXES = [
  { x: 0, y: -150 }, { x: 130, y: -75 }, { x: 130, y: 75 },
  { x: 0, y: 150 }, { x: -130, y: 75 }, { x: -130, y: -75 },
];
const RADAR_LABELS = [
  "Technical Node", "Tactical Flow", "Physical Engine",
  "Cognitive Map", "Psychological State", "Professional Standard",
];

type FormStatus = "idle" | "submitting" | "success" | "error";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(callback: () => void) {
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}
function getReducedMotionSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}
function getReducedMotionServerSnapshot() {
  return false;
}

// Matches Tailwind's `lg` breakpoint — keep in sync with the `lg:` classes below,
// since the layout (absolute/pinned vs normal flow) and the GSAP strategy must agree.
const DESKTOP_QUERY = "(min-width: 1024px)";
function subscribeDesktop(callback: () => void) {
  const mql = window.matchMedia(DESKTOP_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}
function getDesktopSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}
function getDesktopServerSnapshot() {
  return false;
}

function countUpTo(el: HTMLElement | null, target: number, vars: gsap.TweenVars = {}) {
  if (!el) return null;
  const obj = { val: 0 };
  return gsap.to(obj, {
    val: target,
    onUpdate: () => { el.textContent = Math.round(obj.val).toString(); },
    ...vars,
  });
}

export default function Home() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [storyActiveIndex, setStoryActiveIndex] = useState(0);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot
  );
  const cinematic = isDesktop && !reducedMotion;

  const [formStatus, setFormStatus] = useState<FormStatus>("idle");
  const [formMessage, setFormMessage] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollUXRef = useRef<HTMLDivElement>(null);
  const blob1Ref = useRef<HTMLDivElement>(null);
  const blob2Ref = useRef<HTMLDivElement>(null);

  const heroCardRef = useRef<HTMLDivElement>(null);
  const pitchContainerRef = useRef<HTMLDivElement>(null);
  const tacticalPathRef = useRef<SVGPathElement>(null);
  const nodeRef = useRef<SVGCircleElement>(null);
  const nodeGlowRef = useRef<SVGCircleElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const panelValueRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const radarContainerRef = useRef<HTMLDivElement>(null);
  const radarPolyRef = useRef<SVGPolygonElement>(null);
  const radarNodeRefs = useRef<(SVGCircleElement | null)[]>([]);
  const formContainerRef = useRef<HTMLDivElement>(null);

  const storyCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const storyValueRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const heroSectionRef = useRef<HTMLDivElement>(null);
  const metricsSectionRef = useRef<HTMLDivElement>(null);
  const radarSectionRef = useRef<HTMLDivElement>(null);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const lenisRef = useRef<Lenis | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  // ============================================================
  // CINEMATIC MODE (desktop, motion allowed): pinned scrub timeline
  // ============================================================
  useEffect(() => {
    if (!cinematic) return;

    const lenis = new Lenis({
      duration: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {

      gsap.set(pitchContainerRef.current, { scale: 0.5, opacity: 0, y: 100 });
      gsap.set(radarContainerRef.current, { opacity: 0, scale: 0.8, rotationX: 45 });
      gsap.set(formContainerRef.current, { opacity: 0, y: 50, scale: 0.95, pointerEvents: "none" });

      panelRefs.current.forEach((panel, i) => {
        gsap.set(panel, { opacity: 0, x: i % 2 === 0 ? -40 : 40, rotate: i % 2 === 0 ? -3 : 3 });
      });

      const pathLength = tacticalPathRef.current?.getTotalLength() || 1000;
      gsap.set(tacticalPathRef.current, { strokeDasharray: pathLength, strokeDashoffset: pathLength });

      const polyLength = radarPolyRef.current?.getTotalLength() || 1000;
      gsap.set(radarPolyRef.current, { strokeDasharray: polyLength, strokeDashoffset: polyLength, fillOpacity: 0 });
      gsap.set(radarNodeRefs.current, { scale: 0, transformOrigin: "center" });

      // Ambient tracking ping — loops independently of the scrubbed timeline.
      gsap.fromTo(nodeGlowRef.current,
        { scale: 1, opacity: 0.7 },
        { scale: 2.6, opacity: 0, duration: 1.7, ease: "power2.out", repeat: -1, transformOrigin: "150px 500px" }
      );

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "+=6000",
          scrub: 2.5,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            setScrollProgress(self.progress);
            if (progressBarRef.current) {
              gsap.to(progressBarRef.current, { width: `${self.progress * 100}%`, duration: 0.2, ease: 'power2.out' });
            }
            if (scrollUXRef.current) {
              gsap.to(scrollUXRef.current, { opacity: self.progress > 0.05 ? 0 : 0.5, duration: 0.5 });
            }
          }
        }
      });
      timelineRef.current = tl;
      scrollTriggerRef.current = tl.scrollTrigger ?? null;

      // Ambient parallax drift on the background glows across the whole journey.
      tl.to(blob1Ref.current, { x: 140, y: -70, duration: 23, ease: "none" }, 0)
        .to(blob2Ref.current, { x: -120, y: 90, duration: 23, ease: "none" }, 0);

      /* PHASE 1 -> 2: HERO TO PITCH */
      tl.to(heroCardRef.current, {
        y: -150, opacity: 0, filter: "blur(20px)", scale: 0.9, duration: 2.5, ease: "power2.inOut"
      }, 0)
        .to(pitchContainerRef.current, {
          scale: 1, opacity: 1, y: 0, duration: 3, ease: "power3.out"
        }, 1);

      /* PHASE 2: TACTICAL TRACE */
      tl.to(tacticalPathRef.current, { strokeDashoffset: 0, duration: 7, ease: "none" }, 4);

      tl.to([nodeRef.current, nodeGlowRef.current], { x: 100, y: -200, duration: 1.5, ease: "power1.inOut" }, 4)
        .to(panelRefs.current[0], { opacity: 1, x: 0, rotate: 0, duration: 0.6, ease: "back.out(1.6)" }, 4.5)
        .to(panelRefs.current[1], { opacity: 1, x: 0, rotate: 0, duration: 0.6, ease: "back.out(1.6)" }, 5)

        .to([nodeRef.current, nodeGlowRef.current], { x: 250, y: -100, duration: 1.5, ease: "power1.inOut" }, 6)
        .to(panelRefs.current[2], { opacity: 1, x: 0, rotate: 0, duration: 0.6, ease: "back.out(1.6)" }, 6.5)
        .to(panelRefs.current[3], { opacity: 1, x: 0, rotate: 0, duration: 0.6, ease: "back.out(1.6)" }, 7)

        .to([nodeRef.current, nodeGlowRef.current], { x: 450, y: -250, duration: 1.5, ease: "power1.inOut" }, 8)
        .to(panelRefs.current[4], { opacity: 1, x: 0, rotate: 0, duration: 0.6, ease: "back.out(1.6)" }, 8.5)
        .to(panelRefs.current[5], { opacity: 1, x: 0, rotate: 0, duration: 0.6, ease: "back.out(1.6)" }, 9);

      METRICS.forEach((metric, i) => {
        const starts = [4.5, 5, 6.5, 7, 8.5, 9];
        const obj = { val: 0 };
        tl.to(obj, {
          val: metric.value, duration: 0.8, ease: "power1.out",
          onUpdate: () => {
            const el = panelValueRefs.current[i];
            if (el) el.textContent = Math.round(obj.val).toString();
          },
        }, starts[i]);
      });

      /* PHASE 2 -> 3: PITCH TO LAB */
      tl.to(pitchContainerRef.current, {
        scale: 1.5, opacity: 0, filter: "blur(30px)", duration: 3, ease: "power3.inOut"
      }, 12)
        .to(panelRefs.current, { opacity: 0, y: -50, scale: 0.9, stagger: 0.1, duration: 1.5 }, 11)
        .to(radarContainerRef.current, { opacity: 1, scale: 1, rotationX: 0, duration: 3.5, ease: "power4.out" }, 13);

      // Sequential radar draw-in: vertices pop in, then the outline draws, then the fill settles.
      tl.to(radarNodeRefs.current, { scale: 1, duration: 0.6, stagger: 0.12, ease: "back.out(2)" }, 13.6)
        .to(radarPolyRef.current, { strokeDashoffset: 0, duration: 1.8, ease: "power2.out" }, 13.8)
        .to(radarPolyRef.current, { fillOpacity: 1, duration: 1, ease: "power1.out" }, 15.4);

      /* PHASE 3 -> 4: LAB TO FORM */
      tl.to(radarContainerRef.current, {
        scale: 0.8, opacity: 0, y: -150, filter: "blur(15px)", duration: 2.5, ease: "power3.in"
      }, 19)
        .to(formContainerRef.current, {
          opacity: 1, y: 0, scale: 1, pointerEvents: "auto", duration: 3, ease: "power3.out"
        }, 20);

    }, containerRef);

    return () => {
      ctx.revert();
      lenis.destroy();
      lenisRef.current = null;
      timelineRef.current = null;
      scrollTriggerRef.current = null;
    };
  }, [cinematic]);

  // ============================================================
  // STORY MODE (mobile/tablet, motion allowed): natural-scroll reveals
  // ============================================================
  useEffect(() => {
    if (cinematic || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(heroSectionRef.current, { opacity: 0, y: 24, duration: 0.8, ease: "power2.out", delay: 0.1 });

      gsap.set(storyCardRefs.current, { opacity: 0, y: 30 });
      ScrollTrigger.batch(storyCardRefs.current, {
        start: "top 88%",
        onEnter: (batch) => {
          gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: "power3.out" });
          batch.forEach((el) => {
            const i = storyCardRefs.current.indexOf(el as HTMLDivElement);
            if (i === -1) return;
            countUpTo(storyValueRefs.current[i], METRICS[i].value, { duration: 1.1, ease: "power1.out" });
          });
        },
      });

      gsap.from(radarSectionRef.current, {
        opacity: 0, y: 30, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: radarSectionRef.current, start: "top 80%" },
      });

      gsap.from(formSectionRef.current, {
        opacity: 0, y: 30, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: formSectionRef.current, start: "top 85%" },
      });
    });

    return () => ctx.revert();
  }, [cinematic, reducedMotion]);

  // Active section highlight for the nav pips in story mode.
  useEffect(() => {
    if (cinematic) return;
    const sections = [heroSectionRef.current, metricsSectionRef.current, radarSectionRef.current, formSectionRef.current];
    if (sections.some((s) => !s)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = sections.indexOf(entry.target as HTMLDivElement);
            if (idx !== -1) setStoryActiveIndex(idx);
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    sections.forEach((s) => s && io.observe(s));
    return () => io.disconnect();
  }, [cinematic]);

  const goToPhase = (index: number) => {
    if (!cinematic) {
      const targets = [heroSectionRef, metricsSectionRef, radarSectionRef, formSectionRef];
      targets[index]?.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      return;
    }
    const st = scrollTriggerRef.current;
    const tl = timelineRef.current;
    if (!st || !tl) return;
    const duration = tl.duration();
    if (!duration) return;
    const progress = PHASE_TIMES[index] / duration;
    const y = st.start + progress * (st.end - st.start);
    lenisRef.current?.scrollTo(y, { duration: 1.2 });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    setFormStatus("submitting");
    setFormMessage("");

    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          ageGroup: data.get("ageGroup"),
          club: data.get("club"),
          contact: data.get("contact"),
          companyWebsite: data.get("companyWebsite"),
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        setFormStatus("error");
        setFormMessage(body.error || "Something went wrong. Please try again or message us on WhatsApp.");
        return;
      }
      setFormStatus("success");
      setFormMessage("Thanks — we'll be in touch within 24 hours to schedule the trial.");
      form.reset();
    } catch {
      setFormStatus("error");
      setFormMessage("Couldn't reach the server. Please try again or message us on WhatsApp.");
    }
  };

  const phaseWrapClass = cinematic
    ? "absolute inset-0 flex items-center justify-center will-change-transform pointer-events-none opacity-0"
    : "relative w-full flex flex-col items-center justify-center py-8 sm:py-14 px-4 scroll-mt-20 sm:scroll-mt-28";

  function renderEyebrow(index: number) {
    return (
      <span className="text-[9px] text-white/35 font-black tracking-[0.3em] uppercase mb-1.5 block">
        {`0${index + 1} — ${NAV_PHASES[index]}`}
      </span>
    );
  }

  const radarSvg = (
    <svg width="450" height="450" viewBox="-200 -200 400 400" className="overflow-visible w-full max-w-[380px] lg:max-w-[450px] h-auto lg:mt-16 lg:scale-110">
      {[0.2, 0.4, 0.6, 0.8, 1].map((scale, i) => (
        <polygon
          key={`web-${i}`}
          points="0,-150 130,-75 130,75 0,150 -130,75 -130,-75"
          fill="none"
          stroke="currentColor"
          className="text-white/10"
          strokeWidth="1"
          transform={`scale(${scale})`}
        />
      ))}
      {RADAR_AXES.map((pt, i) => (
        <line key={`axis-${i}`} x1="0" y1="0" x2={pt.x} y2={pt.y} stroke="currentColor" strokeWidth="1" className="text-white/10" />
      ))}
      <polygon
        ref={radarPolyRef}
        points="0,-140 110,-60 90,80 0,120 -120,60 -80,-80"
        fill="#C8FF00"
        fillOpacity={cinematic ? 0 : 0.3}
        stroke="#C8FF00"
        strokeWidth="4"
        className="backdrop-blur-sm drop-shadow-[0_0_30px_rgba(200,255,0,0.4)]"
      />
      {RADAR_POINTS.map((pt, i) => (
        <circle
          key={`node-${i}`}
          ref={(el) => { radarNodeRefs.current[i] = el; }}
          cx={pt[0]}
          cy={pt[1]}
          r="6"
          fill="#fff"
          stroke="#C8FF00"
          strokeWidth="3"
          className="drop-shadow-[0_0_10px_#C8FF00]"
        />
      ))}
    </svg>
  );

  return (
    <div className="relative font-sans text-white bg-[#030712] overflow-x-hidden">

      {/* Scroll Down UX Nudge — cinematic only */}
      {cinematic && (
        <div ref={scrollUXRef} className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] flex flex-col items-center gap-2 mix-blend-difference pointer-events-none">
          <span className="text-[10px] uppercase tracking-[0.4em] font-black text-white/50 animate-pulse">Scroll To Track</span>
          <div className="w-[1px] h-14 bg-gradient-to-b from-[#C8FF00] to-transparent animate-pulse shadow-[0_0_10px_#C8FF00]" />
        </div>
      )}

      {/* Persistent contact affordance */}
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat with MFI on WhatsApp, or call ${PHONE_DISPLAY}`}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[110] flex items-center gap-2 rounded-full bg-[#C8FF00] text-black pl-3 pr-4 py-2.5 sm:pl-4 sm:pr-5 sm:py-3 font-black text-[10px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.15em] shadow-[0_10px_30px_rgba(200,255,0,0.35)] hover:shadow-[0_10px_40px_rgba(200,255,0,0.55)] hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-all duration-300"
      >
        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="hidden xs:inline sm:inline">WhatsApp Us</span>
      </a>

      {/* Top Header Navigation */}
      <div className="fixed top-0 left-0 w-full z-[100] pointer-events-auto">
        <div className="w-full h-1 bg-white/5 relative">
          <div
            ref={progressBarRef}
            className="absolute top-0 left-0 h-full bg-[#C8FF00] shadow-[0_0_15px_#C8FF00] rounded-r-full"
            style={{ width: cinematic ? `${scrollProgress * 100}%` : "0%" }}
          />
        </div>

        <nav className="absolute top-3 sm:top-6 left-1/2 -translate-x-1/2 flex items-center justify-center px-2 max-w-[96vw]" aria-label="Page sections">
          <div className="bg-black/60 backdrop-blur-2xl border border-white/10 rounded-full px-3 py-2 sm:px-8 sm:py-4 flex items-center justify-center gap-2.5 sm:gap-8 shadow-xl hover:bg-black transition-colors duration-500">
            {NAV_PHASES.map((phase, i) => {
              const threshold = PHASE_TIMES[i] / (PHASE_TIMES[PHASE_TIMES.length - 1] || 1);
              const isActive = cinematic ? scrollProgress >= threshold - 0.05 : storyActiveIndex === i;

              return (
                <button
                  key={phase}
                  type="button"
                  onClick={() => goToPhase(i)}
                  aria-current={isActive ? "true" : undefined}
                  className="flex items-center gap-1.5 sm:gap-2 group cursor-pointer rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8FF00]"
                >
                  <div className={`w-[5px] h-[5px] rounded-full transition-colors duration-300 shrink-0 ${isActive ? 'bg-[#C8FF00] shadow-[0_0_8px_#C8FF00]' : 'bg-white/20'}`} />
                  <span className={`text-[7px] sm:text-[9px] md:text-[10px] font-black uppercase tracking-[0.12em] sm:tracking-[0.2em] whitespace-nowrap transition-colors duration-300 ${isActive ? 'text-[#C8FF00]' : 'text-neutral-500'}`}>
                    {phase}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      <main className={cinematic ? "h-[6000px] w-full" : "w-full"} ref={containerRef}>
        <div className={cinematic
          ? "w-full h-screen relative flex items-center justify-center overflow-hidden view-layer will-change-transform [perspective:1000px]"
          : "w-full relative flex flex-col items-center"}>

          <div className="absolute inset-0 z-0 overflow-hidden">
            <div ref={blob1Ref} className="absolute top-1/4 left-1/4 w-[60vw] h-[60vw] sm:w-[40vw] sm:h-[40vw] bg-[#C8FF00]/10 rounded-full blur-[80px] sm:blur-[120px] mix-blend-color-dodge opacity-50 pointer-events-none" />
            <div ref={blob2Ref} className="absolute bottom-1/4 right-1/4 w-[70vw] h-[70vw] sm:w-[50vw] sm:h-[50vw] bg-blue-900/10 rounded-full blur-[100px] sm:blur-[150px] mix-blend-screen opacity-40 pointer-events-none" />
            <div className="absolute inset-0 bg-black/20 bg-[radial-gradient(#ffffff22_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />
          </div>

          {/* =========================================
              PHASE 1: HERO STATE
              ========================================= */}
          <div
            ref={(el) => { heroCardRef.current = el; heroSectionRef.current = el; }}
            className={cinematic
              ? "absolute z-50 flex flex-col items-center text-center w-full max-w-[90rem] px-4 will-change-transform mt-8"
              : "relative z-10 flex flex-col items-center text-center w-full max-w-[90rem] px-4 pt-16 pb-8 sm:pt-24 sm:pb-12 scroll-mt-20 sm:scroll-mt-28"}
          >
            <div className="backdrop-blur-3xl bg-[#050505]/60 border border-white/5 rounded-[1.5rem] sm:rounded-[2rem] py-5 sm:py-8 px-4 sm:px-6 md:px-14 shadow-2xl relative overflow-hidden flex flex-col items-center w-full">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#C8FF00] to-transparent opacity-40 shadow-[0_0_10px_#C8FF00]" />

              <div className="rounded-xl sm:rounded-[1.5rem] border border-white/5 shadow-[0_0_40px_rgba(200,255,0,0.15)] bg-black overflow-hidden relative z-10 w-[48px] h-[48px] sm:w-[80px] sm:h-[80px] mb-3 sm:mb-6 flex items-center justify-center p-1.5 sm:p-2 transform transition-transform hover:scale-105 duration-500">
                <Image
                  src="/new-mfi-logo.jpg"
                  alt="MFI Engine Logo"
                  width={80}
                  height={80}
                  className="object-contain w-full h-full"
                  priority
                />
              </div>

              <h2 className="text-[#C8FF00] text-[8px] sm:text-[10px] md:text-xs uppercase tracking-[0.25em] sm:tracking-[0.4em] font-black mb-2 sm:mb-4 drop-shadow-sm">
                Modern Football Institute Platform
              </h2>
              <h1 className="text-xl xs:text-2xl sm:text-4xl md:text-5xl lg:text-7xl font-black tracking-tighter mb-2 sm:mb-6 leading-[1.15] sm:leading-[1.1] text-white text-balance">
                Where Talent Gets <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#f0f0f0] to-[#C8FF00] inline-block mt-1 sm:mt-2 filter drop-shadow-sm">
                  Measured, Not Guessed.
                </span>
              </h1>
              <p className="text-[12px] sm:text-sm md:text-base text-neutral-400 font-medium max-w-4xl mx-auto tracking-wide leading-relaxed sm:leading-relaxed mb-1">
                Operating out of <span className="font-black text-[#C8FF00] drop-shadow-[0_0_15px_rgba(200,255,0,0.8)] inline-block">Maknassy, Tunisia</span>, under the vision of founder <span className="font-black text-white inline-block border-b-2 border-[#C8FF00] ml-1">Moifak Ghabri</span>. MFI trains players from youth (U6&ndash;U9) to Pro Pathway, tracking every player&apos;s progress across our 6-Pillar Development Engine.
              </p>
            </div>
          </div>

          {/* =========================================
              PHASE 2: ASSESSMENT
              ========================================= */}
          <div ref={(el) => { pitchContainerRef.current = el; metricsSectionRef.current = el; }} className={`${phaseWrapClass} z-30`}>

            {cinematic ? (
              <div className="relative w-full max-w-[1100px] aspect-[1.6] border border-white/10 bg-[#050505]/95 backdrop-blur-3xl rounded-3xl overflow-hidden shadow-[0_20px_100px_rgba(0,0,0,0.9)] flex">
                <div className="absolute inset-0 bg-gradient-to-b from-[#C8FF00]/5 to-transparent opacity-50" />

                <svg className="absolute inset-0 w-full h-full opacity-30" viewBox="0 0 1000 666" preserveAspectRatio="none">
                  <rect width="1000" height="666" fill="transparent" />
                  <path d="M 500 0 L 500 666" stroke="white" strokeWidth="2" />
                  <circle cx="500" cy="333" r="60" stroke="white" strokeWidth="2" fill="none" />
                  <rect x="0" y="146" width="160" height="374" stroke="white" strokeWidth="2" fill="none" />
                  <rect x="840" y="146" width="160" height="374" stroke="white" strokeWidth="2" fill="none" />
                  <rect x="0" y="246" width="50" height="174" stroke="white" strokeWidth="2" fill="none" />
                  <rect x="950" y="246" width="50" height="174" stroke="white" strokeWidth="2" fill="none" />
                  <defs>
                    <pattern id="grid-pitch" width="50" height="50" patternUnits="userSpaceOnUse">
                      <path d="M 50 0 L 0 0 0 50" fill="none" stroke="white" strokeWidth="1" className="opacity-10" />
                    </pattern>
                  </defs>
                  <rect width="1000" height="666" fill="url(#grid-pitch)" />
                </svg>

                <svg className="absolute inset-0 w-full h-full overflow-visible z-10" viewBox="0 0 1000 666" preserveAspectRatio="none">
                  <path
                    ref={tacticalPathRef}
                    d="M 150 500 C 300 150, 450 600, 800 200"
                    fill="none"
                    stroke="#C8FF00"
                    className="drop-shadow-[0_0_15px_#C8FF00]"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle ref={nodeGlowRef} cx="150" cy="500" r="14" fill="none" stroke="#C8FF00" strokeWidth="2" opacity="0.6" />
                  <circle
                    ref={nodeRef}
                    cx="150"
                    cy="500"
                    r="10"
                    fill="#FFFFFF"
                    stroke="#C8FF00"
                    className="drop-shadow-[0_0_20px_#C8FF00]"
                    strokeWidth="4"
                  />
                </svg>

                <div className="absolute inset-0 w-full h-full">
                  {METRICS.map((metric, i) => {
                    const positions = [
                      "top-[8%] left-[4%]", "top-[58%] left-[18%]",
                      "top-[8%] left-[42%]", "top-[68%] left-[55%]",
                      "top-[12%] left-[72%]", "top-[58%] right-[4%]"
                    ];
                    return (
                      <div
                        key={i}
                        ref={el => { panelRefs.current[i] = el; }}
                        className={`absolute ${positions[i]} glass-panel backdrop-blur-3xl bg-[#080808]/95 border border-white/10 rounded-2xl p-5 w-[250px] transform will-change-transform shadow-[0_20px_40px_rgba(0,0,0,0.8)]`}
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-[#C8FF00]/10 rounded-xl">
                            <metric.icon className="w-5 h-5 text-[#C8FF00]" />
                          </div>
                          <span className="text-[10px] font-black tracking-[0.2em] uppercase text-[#f0f0f0]">
                            {metric.title}
                          </span>
                        </div>
                        <div className="flex items-baseline gap-2 mb-2">
                          <span ref={el => { panelValueRefs.current[i] = el; }} className="text-5xl font-black font-sans text-white tracking-tighter tabular-nums">
                            0
                          </span>
                          <span className="text-xs text-[#C8FF00] font-black">/100</span>
                        </div>
                        <p className="text-[11px] text-neutral-400 uppercase tracking-widest leading-relaxed mt-2 font-bold">
                          {metric.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="relative z-10 w-full max-w-3xl mx-auto">
                <div className="text-center mb-4 sm:mb-10">
                  {renderEyebrow(1)}
                  <h2 className="text-lg sm:text-3xl font-black text-white tracking-tight mb-1 sm:mb-2">The 6-Pillar Development Engine</h2>
                  <p className="text-[9px] sm:text-[11px] text-[#C8FF00] tracking-[0.2em] sm:tracking-[0.25em] font-black uppercase">Every session, six pillars tracked</p>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:gap-4">
                  {METRICS.map((metric, i) => (
                    <div
                      key={i}
                      ref={(el) => { storyCardRefs.current[i] = el; }}
                      className="glass-panel backdrop-blur-xl bg-[#080808]/95 border border-white/10 rounded-xl sm:rounded-2xl p-2.5 sm:p-5 shadow-[0_20px_40px_rgba(0,0,0,0.6)]"
                    >
                      <div className="flex items-center gap-1.5 sm:gap-3 mb-1.5 sm:mb-4">
                        <div className="p-1 sm:p-2 bg-[#C8FF00]/10 rounded-lg sm:rounded-xl shrink-0">
                          <metric.icon className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-[#C8FF00]" />
                        </div>
                        <span className="text-[8px] sm:text-[10px] font-black tracking-[0.12em] sm:tracking-[0.2em] uppercase text-[#f0f0f0] truncate">{metric.title}</span>
                      </div>
                      <div className="flex items-baseline gap-1 sm:gap-2 mb-1 sm:mb-2">
                        <span ref={(el) => { storyValueRefs.current[i] = el; }} className="text-2xl sm:text-4xl font-black font-sans text-white tracking-tighter tabular-nums">
                          {reducedMotion ? metric.value : 0}
                        </span>
                        <span className="text-[9px] sm:text-xs text-[#C8FF00] font-black">/100</span>
                      </div>
                      <p className="hidden sm:block text-[11px] text-neutral-400 uppercase tracking-widest leading-relaxed mt-2 font-bold">{metric.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* =========================================
              PHASE 3: THE ENGINE (RADAR)
              ========================================= */}
          <div ref={(el) => { radarContainerRef.current = el; radarSectionRef.current = el; }} className={`${phaseWrapClass} z-40 ${cinematic ? "[perspective:1200px]" : ""}`}>
            {cinematic ? (
              <div className="relative z-10 w-full max-w-[750px] aspect-square rounded-full border border-white/5 bg-black/70 backdrop-blur-3xl flex items-center justify-center shadow-[0_0_150px_rgba(200,255,0,0.08)] flex-col p-10 backdrop-saturate-150">
                <div className="absolute top-[12%] text-center px-10">
                  <h3 className="text-3xl font-black text-white tracking-tight mb-2 uppercase">The MFI Development Engine</h3>
                  <p className="text-[10px] text-[#C8FF00] tracking-[0.3em] font-black uppercase">Six Pillars, Tracked Every Session</p>
                </div>

                {radarSvg}

                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-[28%] left-1/2 -translate-x-1/2 text-[10px] font-black text-[#C8FF00] tracking-[0.25em] uppercase drop-shadow-[0_0_10px_#000]">Technical Node</div>
                  <div className="absolute top-[40%] right-[12%] text-[10px] font-black text-white tracking-[0.25em] uppercase">Tactical Flow</div>
                  <div className="absolute bottom-[35%] right-[12%] text-[10px] font-black text-white tracking-[0.25em] uppercase">Physical Engine</div>
                  <div className="absolute bottom-[20%] left-1/2 -translate-x-1/2 text-[10px] font-black text-white tracking-[0.25em] uppercase">Cognitive Map</div>
                  <div className="absolute bottom-[35%] left-[12%] text-[10px] font-black text-white tracking-[0.25em] uppercase">Psychological State</div>
                  <div className="absolute top-[40%] left-[12%] text-[10px] font-black text-white tracking-[0.25em] uppercase">Professional Standard</div>
                </div>
              </div>
            ) : (
              <div className="relative z-10 w-full max-w-[360px] sm:max-w-[460px] rounded-[2rem] border border-white/5 bg-black/70 backdrop-blur-3xl shadow-[0_0_150px_rgba(200,255,0,0.08)] p-5 sm:p-8 flex flex-col items-center backdrop-saturate-150">
                {renderEyebrow(2)}
                <h3 className="text-base sm:text-3xl font-black text-white tracking-tight mb-1 sm:mb-2 uppercase text-center">The MFI Development Engine</h3>
                <p className="text-[8px] sm:text-[10px] text-[#C8FF00] tracking-[0.15em] sm:tracking-[0.3em] font-black uppercase text-center">Six Pillars, Tracked Every Session</p>

                <div className="mt-3 sm:mt-6 w-full flex justify-center">
                  {radarSvg}
                </div>

                <ul className="mt-3 sm:mt-6 grid grid-cols-2 gap-x-3 sm:gap-x-4 gap-y-1.5 sm:gap-y-2 w-full max-w-[280px] sm:max-w-[320px]">
                  {RADAR_LABELS.map((label) => (
                    <li key={label} className="flex items-center gap-1 sm:gap-1.5 text-[8px] sm:text-[9px] font-black text-white/80 tracking-[0.06em] sm:tracking-[0.1em] uppercase">
                      <span className="w-1 h-1 rounded-full bg-[#C8FF00] shrink-0" />
                      {label}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* =========================================
              PHASE 4: ONBOARDING FORM
              ========================================= */}
          <div ref={(el) => { formContainerRef.current = el; formSectionRef.current = el; }} className={`${phaseWrapClass} z-50`}>
            <div className="relative z-10 w-full max-w-2xl p-4 sm:p-8 md:p-14 bg-[#0A0A0A]/95 backdrop-blur-3xl border border-white/10 rounded-[1.5rem] sm:rounded-[2.5rem] shadow-[0_50px_100px_rgba(0,0,0,0.9)] overflow-hidden backdrop-saturate-200">
              <div className="absolute -top-[100px] -left-[100px] w-[200px] h-[200px] bg-[#C8FF00]/20 blur-[120px] rounded-full pointer-events-none" />

              <div className="relative z-10">
                {!cinematic && renderEyebrow(3)}
                <span className="text-[#C8FF00] text-[9px] sm:text-[10px] font-black uppercase tracking-widest mb-2 sm:mb-4 block">Enrollment Open &mdash; 2026 Intake</span>
                <h3 className="text-2xl sm:text-4xl md:text-5xl font-black mb-2 sm:mb-6 text-white tracking-tighter">Book a Trial Session.</h3>
                <p className="text-neutral-400 text-[12px] sm:text-base mb-4 sm:mb-10 leading-relaxed max-w-xl font-medium">
                  Bring your player to a hands-on session with our coaching staff. No forms to sign on the spot &mdash; just real training and a clear read on where they stand across the 6 pillars.
                </p>

                <form className="space-y-3 sm:space-y-6" onSubmit={handleSubmit}>
                  <input
                    type="text"
                    name="companyWebsite"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                  />

                  <div className="grid grid-cols-2 gap-3 sm:gap-6">
                    <div className="col-span-2 md:col-span-1">
                      <label htmlFor="name" className="text-[9px] uppercase tracking-[0.2em] text-[#C8FF00] font-black mb-1 sm:mb-2 block">Parent / Guardian Name</label>
                      <input id="name" name="name" type="text" required autoComplete="name" placeholder="e.g. Ahmed Ben Salah" className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 sm:px-5 py-2.5 sm:py-5 text-white focus:outline-none focus:border-[#C8FF00]/80 focus:ring-2 focus:ring-[#C8FF00]/50 transition-all font-bold text-[13px] sm:text-sm placeholder:text-white/30" />
                    </div>
                    <div className="col-span-2 md:col-span-1">
                      <label htmlFor="ageGroup" className="text-[9px] uppercase tracking-[0.2em] text-[#C8FF00] font-black mb-1 sm:mb-2 block">Player&apos;s Age Group</label>
                      <select id="ageGroup" name="ageGroup" required defaultValue="" className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 sm:px-5 py-2.5 sm:py-5 text-white focus:outline-none focus:border-[#C8FF00]/80 focus:ring-2 focus:ring-[#C8FF00]/50 transition-all font-bold text-[13px] sm:text-sm">
                        <option value="" disabled>Select age group</option>
                        {AGE_GROUPS.map((group) => (
                          <option key={group} value={group}>{group}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="club" className="text-[9px] uppercase tracking-[0.2em] text-neutral-500 font-black mb-1 sm:mb-2 block">Player&apos;s Current Club (optional)</label>
                    <input id="club" name="club" type="text" autoComplete="off" placeholder="e.g. ES Maknassy U10" className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 sm:px-5 py-2.5 sm:py-5 text-white focus:outline-none focus:border-[#C8FF00]/80 focus:ring-2 focus:ring-[#C8FF00]/50 transition-all font-bold text-[13px] sm:text-sm placeholder:text-white/30" />
                  </div>

                  <div>
                    <label htmlFor="contact" className="text-[9px] uppercase tracking-[0.2em] text-neutral-500 font-black mb-1 sm:mb-2 block">Email or WhatsApp Number</label>
                    <input id="contact" name="contact" type="text" required autoComplete="email" placeholder="you@example.com or +216 XX XXX XXX" className="w-full bg-black/50 border border-white/10 rounded-2xl px-4 sm:px-5 py-2.5 sm:py-5 text-white focus:outline-none focus:border-[#C8FF00]/80 focus:ring-2 focus:ring-[#C8FF00]/50 transition-all font-bold text-[13px] sm:text-sm placeholder:text-white/30" />
                  </div>

                  <button
                    type="submit"
                    disabled={formStatus === "submitting"}
                    className="w-full relative mt-3 sm:mt-8 group overflow-hidden rounded-xl sm:rounded-2xl bg-white text-black font-black text-[11px] sm:text-[12px] tracking-[0.2em] uppercase py-3.5 sm:py-6 flex items-center justify-center gap-3 sm:gap-4 hover:shadow-[0_0_40px_rgba(200,255,0,0.6)] transition-all duration-500 transform hover:-translate-y-1 disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none"
                  >
                    <span>{formStatus === "submitting" ? "Sending..." : "Book My Trial Session"}</span>
                    <Send className="w-4 h-4 sm:w-5 sm:h-5 transition-transform" aria-hidden="true" />
                  </button>

                  <p role="status" aria-live="polite" className={`text-xs font-bold text-center ${formStatus === "error" ? "text-red-400" : "text-[#C8FF00]"}`}>
                    {formMessage}
                  </p>
                </form>
              </div>
            </div>
          </div>

        </div>
      </main>

    </div>
  );
}
