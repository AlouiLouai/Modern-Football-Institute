"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Activity, Shield, Brain, Zap, Target, Briefcase, Send, ChevronDown } from "lucide-react";
import Image from "next/image";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Home() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollUXRef = useRef<HTMLDivElement>(null);

  const heroCardRef = useRef<HTMLDivElement>(null);
  const pitchContainerRef = useRef<HTMLDivElement>(null);
  const tacticalPathRef = useRef<SVGPathElement>(null);
  const nodeRef = useRef<SVGCircleElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const radarContainerRef = useRef<HTMLDivElement>(null);
  const radarPolyRef = useRef<SVGPolygonElement>(null);
  const formContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {

    // Initialize Lenis for Buttery Smooth Scrolling
    const lenis = new Lenis({
      duration: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
    });

    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {

      gsap.set(pitchContainerRef.current, { scale: 0.5, opacity: 0, y: 100 });
      gsap.set(panelRefs.current, { opacity: 0, x: -20 });
      gsap.set(radarContainerRef.current, { opacity: 0, scale: 0.8, rotationX: 45 });
      gsap.set(formContainerRef.current, { opacity: 0, y: 50, scale: 0.95, pointerEvents: "none" });

      const pathLength = tacticalPathRef.current?.getTotalLength() || 1000;
      gsap.set(tacticalPathRef.current, {
        strokeDasharray: pathLength,
        strokeDashoffset: pathLength
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "+=6000", // Reduced slightly so Vanguard form hits faster
          scrub: 2.5,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              gsap.to(progressBarRef.current, { width: `${self.progress * 100}%`, duration: 0.2, ease: 'power2.out' });
            }
            if (scrollUXRef.current) {
              gsap.to(scrollUXRef.current, { opacity: self.progress > 0.05 ? 0 : 0.5, duration: 0.5 });
            }
          }
        }
      });

      /* =======================
         PHASE 1 -> 2: HERO TO PITCH
         ======================= */
      tl.to(heroCardRef.current, {
        y: -150,
        opacity: 0,
        filter: "blur(20px)",
        scale: 0.9,
        duration: 2.5,
        ease: "power2.inOut"
      }, 0)
        .to(pitchContainerRef.current, {
          scale: 1,
          opacity: 1,
          y: 0,
          duration: 3,
          ease: "power3.out"
        }, 1);

      /* =======================
         PHASE 2: TACTICAL TRACE
         ======================= */
      tl.to(tacticalPathRef.current, {
        strokeDashoffset: 0,
        duration: 7,
        ease: "none"
      }, 4);

      tl.to(nodeRef.current, { x: 100, y: -200, duration: 1.5, ease: "power1.inOut" }, 4)
        .to(panelRefs.current[0], { opacity: 1, x: 0, duration: 0.5 }, 4.5)
        .to(panelRefs.current[1], { opacity: 1, x: 0, duration: 0.5 }, 5)

        .to(nodeRef.current, { x: 250, y: -100, duration: 1.5, ease: "power1.inOut" }, 6)
        .to(panelRefs.current[2], { opacity: 1, x: 0, duration: 0.5 }, 6.5)
        .to(panelRefs.current[3], { opacity: 1, x: 0, duration: 0.5 }, 7)

        .to(nodeRef.current, { x: 450, y: -250, duration: 1.5, ease: "power1.inOut" }, 8)
        .to(panelRefs.current[4], { opacity: 1, x: 0, duration: 0.5 }, 8.5)
        .to(panelRefs.current[5], { opacity: 1, x: 0, duration: 0.5 }, 9);

      /* =======================
         PHASE 2 -> 3: PITCH TO LAB
         ======================= */
      tl.to(pitchContainerRef.current, {
        scale: 1.5,
        opacity: 0,
        filter: "blur(30px)",
        duration: 3,
        ease: "power3.inOut"
      }, 12)
        .to(panelRefs.current, {
          opacity: 0,
          y: -50,
          scale: 0.9,
          stagger: 0.1,
          duration: 1.5
        }, 11)
        .to(radarContainerRef.current, {
          opacity: 1,
          scale: 1,
          rotationX: 0,
          duration: 3.5,
          ease: "power4.out"
        }, 13);

      tl.fromTo(radarPolyRef.current,
        { scale: 0, transformOrigin: "center center" },
        { scale: 1, duration: 3.5, ease: "elastic.out(1.2, 0.5)" },
        14
      );

      /* =======================
         PHASE 3 -> 4: LAB TO FORM
         ======================= */
      tl.to(radarContainerRef.current, {
        scale: 0.8,
        opacity: 0,
        y: -150,
        filter: "blur(15px)",
        duration: 2.5,
        ease: "power3.in"
      }, 19)
        .to(formContainerRef.current, {
          opacity: 1,
          y: 0,
          scale: 1,
          pointerEvents: "auto",
          duration: 3,
          ease: "power3.out"
        }, 20);

      // Stop scrolling exactly here, no further buffer to create solid stop feeling

    }, containerRef);

    return () => {
      ctx.revert();
      lenis.destroy();
    };
  }, []);

  const metrics = [
    { icon: Activity, title: "Physical", value: "94", desc: "Elite output bounds. Anaerobic endurance & sprint capacity mapping." },
    { icon: Brain, title: "Cognitive", value: "88", desc: "Decision temporal sync. Spatial mapping and reactive agility." },
    { icon: Shield, title: "Tactical", value: "91", desc: "Spatial awareness matrix. Defense lines & off-ball motion." },
    { icon: Target, title: "Technical", value: "96", desc: "Precision biomechanics. Passing vectors and striking form." },
    { icon: Zap, title: "Psychological", value: "89", desc: "Resilience threshold. Pressure handling under acute stress." },
    { icon: Briefcase, title: "Professional", value: "93", desc: "Discipline and conduct. Training adherence integration." }
  ];

  const radarAxes = [
    { x: 0, y: -150 }, { x: 130, y: -75 }, { x: 130, y: 75 },
    { x: 0, y: 150 }, { x: -130, y: 75 }, { x: -130, y: -75 }
  ];

  return (
    <div className="relative font-sans text-white bg-[#030712] overflow-x-hidden">

      {/* Scroll Down UX Nudge */}
      <div ref={scrollUXRef} className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] flex flex-col items-center gap-2 mix-blend-difference pointer-events-none">
        <span className="text-[10px] uppercase tracking-[0.4em] font-black text-white/50 animate-pulse">Scroll To Track</span>
        <div className="w-[1px] h-14 bg-gradient-to-b from-[#C8FF00] to-transparent animate-pulse shadow-[0_0_10px_#C8FF00]" />
      </div>

      {/* Top Header Navigation */}
      <div className="fixed top-0 left-0 w-full z-[100] pointer-events-auto">
        <div className="w-full h-1 bg-white/5 relative">
          <div
            ref={progressBarRef}
            className="absolute top-0 left-0 h-full bg-[#C8FF00] shadow-[0_0_15px_#C8FF00] rounded-r-full"
            style={{ width: `0%` }}
          />
        </div>

        <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-none">
          <div className="bg-black/60 backdrop-blur-2xl border border-white/10 rounded-full px-8 py-4 flex items-center justify-center gap-8 shadow-xl pointer-events-auto hover:bg-black transition-colors duration-500">
            {["Initiate", "Scan", "Lab", "Access"].map((phase, i) => {
              // Determine active item roughly based on timeline fractions (4 phases)
              const threshold = i * 0.25;
              const isActive = scrollProgress >= threshold - 0.05;

              return (
                <div key={i} className="flex items-center gap-2 group cursor-pointer">
                  <div className={`w-[5px] h-[5px] rounded-full transition-colors duration-300 ${isActive ? 'bg-[#C8FF00] shadow-[0_0_8px_#C8FF00]' : 'bg-white/20'}`} />
                  <span className={`text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] transition-colors duration-300 ${isActive ? 'text-[#C8FF00]' : 'text-neutral-500'}`}>
                    {phase}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <main className="h-[6000px] w-full" ref={containerRef}>
        <div className="w-full h-screen relative flex items-center justify-center overflow-hidden view-layer will-change-transform perspective-1000">

          <div className="absolute inset-0 z-0">
            <div className="absolute top-1/4 left-1/4 w-[40vw] h-[40vw] bg-[#C8FF00]/10 rounded-full blur-[120px] mix-blend-color-dodge opacity-50 pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-[50vw] h-[50vw] bg-blue-900/10 rounded-full blur-[150px] mix-blend-screen opacity-40 pointer-events-none" />
            <div className="absolute inset-0 bg-black/20 bg-[radial-gradient(#ffffff22_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />
          </div>

          {/* =========================================
              PHASE 1: HERO STATE
              ========================================= */}
          <div ref={heroCardRef} className="absolute z-50 flex flex-col items-center text-center w-full max-w-[90rem] px-4 will-change-transform mt-8">
            <div className="backdrop-blur-3xl bg-[#050505]/60 border border-white/5 rounded-[2rem] py-8 px-6 md:px-14 shadow-2xl relative overflow-hidden flex flex-col items-center w-full">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#C8FF00] to-transparent opacity-40 shadow-[0_0_10px_#C8FF00]" />

              <div className="rounded-[1.5rem] border border-white/5 shadow-[0_0_40px_rgba(200,255,0,0.15)] bg-black overflow-hidden relative z-10 w-[80px] h-[80px] mb-6 flex items-center justify-center p-2 transform transition-transform hover:scale-105 duration-500">
                <Image
                  src="/new-mfi-logo.jpg"
                  alt="MFI Engine Logo"
                  width={80}
                  height={80}
                  className="object-contain w-full h-full"
                  priority
                />
              </div>

              <h2 className="text-[#C8FF00] text-[10px] md:text-xs uppercase tracking-[0.4em] font-black mb-4 drop-shadow-sm">
                Modern Football Institute Platform
              </h2>
              <h1 className="text-3xl md:text-5xl lg:text-7xl font-black tracking-tighter mb-6 leading-[1.05] text-white whitespace-nowrap">
                Where Talent Gets <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#f0f0f0] to-[#C8FF00] inline-block mt-2 filter drop-shadow-sm">
                  Measured, Not Guessed.
                </span>
              </h1>
              <p className="text-sm md:text-base text-neutral-400 font-medium max-w-4xl mx-auto tracking-wide leading-relaxed mb-2">
                Operating out of <span className="font-black text-[#C8FF00] drop-shadow-[0_0_15px_rgba(200,255,0,0.8)] inline-block">Maknassy, Tunisia</span>, under the vision of founder <span className="font-black text-white inline-block border-b-2 border-[#C8FF00] ml-1">Moifak Ghabri</span>. The MFI mathematically breaks down raw potential from youth (U6-U9) to Pro-level algorithms using our 6-Pillar Neural Engine.
              </p>
            </div>
          </div>

          {/* =========================================
              PHASE 2: TACTICAL TRACE
              ========================================= */}
          <div ref={pitchContainerRef} className="absolute inset-0 z-30 flex items-center justify-center will-change-transform pointer-events-none">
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
                {metrics.map((metric, i) => {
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
                        <span className="text-5xl font-black font-sans text-white tracking-tighter">
                          {metric.value}
                        </span>
                        <span className="text-xs text-[#C8FF00] font-black">
                          /100
                        </span>
                      </div>
                      <p className="text-[10px] text-neutral-400 uppercase tracking-widest leading-relaxed mt-2 font-bold">
                        {metric.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* =========================================
              PHASE 3: THE LABORATORY (RADAR)
              ========================================= */}
          <div ref={radarContainerRef} className="absolute inset-0 z-40 flex items-center justify-center will-change-transform pointer-events-none perspective-[1200px]">
            <div className="relative w-[750px] h-[750px] rounded-full border border-white/5 bg-black/70 backdrop-blur-3xl flex items-center justify-center shadow-[0_0_150px_rgba(200,255,0,0.08)] flex-col p-10 backdrop-saturate-150">
              <div className="absolute top-[12%] text-center px-10">
                <h3 className="text-3xl font-black text-white tracking-tight mb-2 uppercase">The MFI Meta-Engine</h3>
                <p className="text-[10px] text-[#C8FF00] tracking-[0.3em] font-black uppercase">Algorithmic Neural Weighting</p>
              </div>

              <svg width="450" height="450" viewBox="-200 -200 400 400" className="overflow-visible mt-16 transform scale-110">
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
                {radarAxes.map((pt, i) => (
                  <line key={`axis-${i}`} x1="0" y1="0" x2={pt.x} y2={pt.y} stroke="currentColor" strokeWidth="1" className="text-white/10" />
                ))}
                <polygon
                  ref={radarPolyRef}
                  points="0,-140 110,-60 90,80 0,120 -120,60 -80,-80"
                  fill="rgba(200, 255, 0, 0.3)"
                  stroke="#C8FF00"
                  strokeWidth="4"
                  className="backdrop-blur-sm drop-shadow-[0_0_30px_rgba(200,255,0,0.4)]"
                />
                {[[0, -140], [110, -60], [90, 80], [0, 120], [-120, 60], [-80, -80]].map((pt, i) => (
                  <circle key={`node-${i}`} cx={pt[0]} cy={pt[1]} r="6" fill="#fff" stroke="#C8FF00" strokeWidth="3" className="drop-shadow-[0_0_10px_#C8FF00]" />
                ))}
              </svg>

              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[28%] left-1/2 -translate-x-1/2 text-[10px] font-black text-[#C8FF00] tracking-[0.25em] uppercase drop-shadow-[0_0_10px_#000]">Technical Node</div>
                <div className="absolute top-[40%] right-[12%] text-[10px] font-black text-white tracking-[0.25em] uppercase">Tactical Flow</div>
                <div className="absolute bottom-[35%] right-[12%] text-[10px] font-black text-white tracking-[0.25em] uppercase">Physical Engine</div>
                <div className="absolute bottom-[20%] left-1/2 -translate-x-1/2 text-[10px] font-black text-white tracking-[0.25em] uppercase">Cognitive Map</div>
                <div className="absolute bottom-[35%] left-[12%] text-[10px] font-black text-white tracking-[0.25em] uppercase">Psychological State</div>
                <div className="absolute top-[40%] left-[12%] text-[10px] font-black text-white tracking-[0.25em] uppercase">Professional Standard</div>
              </div>
            </div>
          </div>

          {/* =========================================
              PHASE 4: ONBOARDING FORM
              ========================================= */}
          <div ref={formContainerRef} className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none">
            <div className="w-full max-w-2xl p-14 bg-[#0A0A0A]/95 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] shadow-[0_50px_100px_rgba(0,0,0,0.9)] relative overflow-hidden backdrop-saturate-200">
              <div className="absolute -top-[100px] -left-[100px] w-[200px] h-[200px] bg-[#C8FF00]/20 blur-[120px] rounded-full pointer-events-none" />

              <div className="relative z-10">
                <span className="text-[#C8FF00] text-[10px] font-black uppercase tracking-widest mb-4 block">Beta Framework Deployment</span>
                <h3 className="text-4xl md:text-5xl font-black mb-6 text-white tracking-tighter">Install The Vanguard.</h3>
                <p className="text-neutral-400 text-sm md:text-base mb-10 leading-relaxed max-w-xl font-medium">
                  Secure an institutional API license to run the MFI intelligence models locally directly on your analytical servers.
                </p>

                <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="group col-span-2 md:col-span-1">
                      <label className="text-[9px] uppercase tracking-[0.2em] text-[#C8FF00] font-black mb-2 block">Executive Name</label>
                      <input type="text" placeholder="John Doe" className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-5 text-white focus:outline-none focus:border-[#C8FF00]/80 focus:ring-2 focus:ring-[#C8FF00]/50 transition-all font-bold text-sm placeholder:text-white/30" />
                    </div>
                    <div className="group col-span-2 md:col-span-1">
                      <label className="text-[9px] uppercase tracking-[0.2em] text-neutral-500 font-black mb-2 block">Organization Link</label>
                      <input type="text" placeholder="fc-name.com" className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-5 text-white focus:outline-none focus:border-[#C8FF00]/80 focus:ring-2 focus:ring-[#C8FF00]/50 transition-all font-bold text-sm placeholder:text-white/30" />
                    </div>
                  </div>

                  <div className="group">
                    <label className="text-[9px] uppercase tracking-[0.2em] text-neutral-500 font-black mb-2 block">System Endpoint (Email)</label>
                    <input type="email" placeholder="analytics@club.com" className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-5 text-white focus:outline-none focus:border-[#C8FF00]/80 focus:ring-2 focus:ring-[#C8FF00]/50 transition-all font-bold text-sm placeholder:text-white/30" />
                  </div>

                  <button className="w-full relative mt-8 group overflow-hidden rounded-2xl bg-white text-black font-black text-[12px] tracking-[0.2em] uppercase py-6 flex items-center justify-center gap-4 hover:shadow-[0_0_40px_rgba(200,255,0,0.6)] transition-all duration-500 transform hover:-translate-y-1">
                    <span>Initiate Application Protocol</span>
                    <Send className="w-5 h-5 transition-transform" />
                  </button>
                </form>
              </div>
            </div>
          </div>

        </div>
      </main>

    </div >
  );
}
