"use client";

import Script from "next/script";
import { useEffect, useRef, useState, type CSSProperties } from "react";

const SCRIPT_URLS = {
  tailwind: "https://cdn.tailwindcss.com",
  gsap: "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js",
  scrollTrigger:
    "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js",
  three: "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",
  iconify: "https://code.iconify.design/iconify-icon/1.0.7/iconify-icon.min.js",
  lucide: "https://unpkg.com/lucide@latest",
};

const navItems = [
  ["Use cases", "use-cases"],
  ["Systems", "systems"],
];

const useCases = [
  {
    title: "Voice interview agents",
    meta: "Candidate, expert, customer, and operator interviews",
    detail: "Natural voice flows that probe for signal, capture transcripts, score responses, and prepare structured summaries.",
    icon: "mic-2",
    clip: "clip-poly-1",
  },
  {
    title: "VC workflow systems",
    meta: "Dealflow triage / memo prep / founder research",
    detail: "Agents that turn fragmented inbound, notes, decks, and market research into repeatable investment workflows.",
    icon: "line-chart",
    clip: "clip-poly-2",
  },
  {
    title: "Local business automation",
    meta: "Lead intake / dispatch / bookings / reporting",
    detail: "Practical automations for teams that need work routed, customers answered, and daily operations made visible.",
    icon: "store",
    clip: "clip-poly-3",
  },
  {
    title: "Financial provider ops",
    meta: "Document-heavy, high-trust, human-reviewed flows",
    detail: "Agentic workflows designed around approvals, audit trails, sensitive context, and clear escalation paths.",
    icon: "shield-check",
    clip: "clip-poly-1",
  },
  {
    title: "Research copilots",
    meta: "Market maps / diligence / competitive intelligence",
    detail: "Long-running research systems that gather, compare, cite, and keep a human in the decision loop.",
    icon: "search-check",
    clip: "clip-poly-2",
  },
  {
    title: "Custom internal agents",
    meta: "From first prototype to production workflow",
    detail: "Bespoke agents that fit the actual shape of a business instead of forcing teams into generic tooling.",
    icon: "workflow",
    clip: "clip-poly-3",
  },
];

const architectureItems = [
  ["Model orchestration", "Pick the right model, tool, memory, and routing logic for each job, not one generic prompt."],
  ["Human checkpoints", "Approvals, review queues, and escalation paths are designed into the workflow from day one."],
  ["Data boundaries", "Connect what the agent needs while keeping sensitive operational context scoped and traceable."],
  ["Measurement loop", "Every build ships with quality signals: completion rate, review rate, time saved, and failure modes."],
];

const consoleRows = [
  ["VOICE", "Interview loop", "Live"],
  ["VC", "Deal memo queue", "Review"],
  ["LOCAL", "Ops dispatcher", "Ready"],
  ["FIN", "Document triage", "Guarded"],
];

type GsapTimeline = {
  to: (target: unknown, vars: Record<string, unknown>, position?: number | string) => GsapTimeline;
  from: (target: unknown, vars: Record<string, unknown>, position?: number | string) => GsapTimeline;
};

type GsapRuntime = {
  context: (callback: () => void) => { revert: () => void };
  quickTo: (
    target: Element | string,
    property: string,
    vars: Record<string, unknown>,
  ) => (value: number) => void;
  registerPlugin: (...plugins: unknown[]) => void;
  set: (target: unknown, vars: Record<string, unknown>) => void;
  timeline: (vars?: Record<string, unknown>) => GsapTimeline;
  to: (target: unknown, vars: Record<string, unknown>) => void;
  utils: {
    toArray: <T extends Element>(target: string) => T[];
  };
};

type ScrollTriggerRuntime = {
  getAll: () => Array<{ kill: () => void }>;
};

type ThreeRenderer = {
  dispose: () => void;
  render: (scene: unknown, camera: unknown) => void;
  setPixelRatio: (ratio: number) => void;
  setSize: (width: number, height: number, updateStyle?: boolean) => void;
};

type ThreeScene = {
  add: (...objects: unknown[]) => void;
};

type ThreeCamera = Record<string, never>;

type ThreeGeometry = {
  dispose: () => void;
};

type ThreeMaterial = {
  dispose: () => void;
  uniforms?: Record<string, { value: unknown }>;
};

type ThreeMesh = {
  rotation?: Record<string, number>;
};

type ThreeRuntime = {
  AmbientLight: new (color: string, intensity: number) => unknown;
  Camera: new () => ThreeCamera;
  Color: new (color: string) => unknown;
  DoubleSide: unknown;
  Mesh: new (geometry?: unknown, material?: unknown) => ThreeMesh;
  PlaneGeometry: new (
    width: number,
    height: number,
    widthSegments?: number,
    heightSegments?: number,
  ) => ThreeGeometry;
  Scene: new () => ThreeScene;
  ShaderMaterial: new (params: {
    fragmentShader: string;
    transparent?: boolean;
    uniforms?: Record<string, { value: unknown }>;
    vertexShader: string;
  }) => ThreeMaterial;
  WebGLRenderer: new (params: {
    alpha?: boolean;
    antialias?: boolean;
    canvas?: HTMLCanvasElement;
  }) => ThreeRenderer;
};

type RuntimeWindow = Window & {
  gsap?: GsapRuntime;
  ScrollTrigger?: ScrollTriggerRuntime;
  THREE?: ThreeRuntime;
  lucide?: {
    createIcons: () => void;
  };
};

function loadRuntimeScript(id: string, src: string) {
  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-agenticy-script="${id}"]`,
    );

    if (existing) {
      if (existing.dataset.loaded === "true") {
        resolve();
        return;
      }

      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error(`Failed to load ${src}`)), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.dataset.agenticyScript = id;
    script.addEventListener(
      "load",
      () => {
        script.dataset.loaded = "true";
        resolve();
      },
      { once: true },
    );
    script.addEventListener("error", () => reject(new Error(`Failed to load ${src}`)), {
      once: true,
    });
    document.head.appendChild(script);
  });
}

export default function Home() {
  const initializedRef = useRef(false);
  const cleanupRef = useRef<() => void>(() => {});
  const [humanReview, setHumanReview] = useState(true);
  const [autonomy, setAutonomy] = useState(72);

  useEffect(() => {
    let waitTimer = 0;
    let disposed = false;

    const initialize = async () => {
      try {
        await loadRuntimeScript("gsap", SCRIPT_URLS.gsap);
        await loadRuntimeScript("scroll-trigger", SCRIPT_URLS.scrollTrigger);
        await loadRuntimeScript("three", SCRIPT_URLS.three);
        await loadRuntimeScript("iconify", SCRIPT_URLS.iconify);
        await loadRuntimeScript("lucide", SCRIPT_URLS.lucide);
      } catch (error) {
        console.error(error);
        return;
      }

      const runtime = window as RuntimeWindow;
      const gsap = runtime.gsap;
      const ScrollTrigger = runtime.ScrollTrigger;
      const THREE = runtime.THREE;

      if (!gsap || !ScrollTrigger || !THREE) {
        waitTimer = window.setTimeout(() => {
          void initialize();
        }, 100);
        return;
      }

      if (initializedRef.current || disposed) {
        return;
      }

      initializedRef.current = true;
      runtime.lucide?.createIcons();
      gsap.registerPlugin(ScrollTrigger);

      const cleanupTasks: Array<() => void> = [];
      const ctx = gsap.context(() => {
        gsap.set("#agentCore", { scale: 1, opacity: 1, transformOrigin: "50% 50%" });
        gsap.set(".agent-orbit", { rotate: 0, transformOrigin: "50% 50%" });
        gsap.set(".hero-copy-line", { yPercent: 0, opacity: 1 });

        gsap
          .timeline({
            scrollTrigger: {
              trigger: "#hero",
              start: "top top",
              end: "bottom bottom",
              scrub: 1.2,
            },
          })
          .to("#agentCore", { scale: 1.42, opacity: 0.5, ease: "none" }, 0)
          .to(".agent-orbit-a", { rotate: 72, ease: "none" }, 0)
          .to(".agent-orbit-b", { rotate: -92, ease: "none" }, 0)
          .to(".agent-node", { scale: 1.18, opacity: 0.35, stagger: 0.04, ease: "none" }, 0.05)
          .to(".hero-copy-line", { yPercent: -22, opacity: 0.18, stagger: 0.06, ease: "none" }, 0.18)
          .to("#heroSignalPanel", { yPercent: -14, opacity: 0.42, ease: "none" }, 0.1);

        const gallery = document.querySelector<HTMLElement>("#use-cases");
        const track = document.querySelector<HTMLElement>("#track-emq");

        if (gallery && track) {
          gsap.to(track, {
            x: () => {
              const travel = track.scrollWidth - window.innerWidth + 72;
              return -Math.max(0, travel);
            },
            ease: "none",
            scrollTrigger: {
              trigger: gallery,
              start: "top top",
              end: "bottom bottom",
              scrub: 1.2,
              invalidateOnRefresh: true,
            },
          });
        }

        gsap.utils.toArray<HTMLElement>(".gs-te-cta").forEach((button) => {
          const enter = () =>
            gsap.to(button, {
              boxShadow: "0 0 20px rgba(34,211,238,0.3)",
              duration: 0.24,
              ease: "power2.out",
            });
          const leave = () =>
            gsap.to(button, {
              boxShadow: "0 0 0 rgba(34,211,238,0)",
              duration: 0.28,
              ease: "power2.out",
            });

          button.addEventListener("mouseenter", enter);
          button.addEventListener("mouseleave", leave);
          cleanupTasks.push(() => {
            button.removeEventListener("mouseenter", enter);
            button.removeEventListener("mouseleave", leave);
          });
        });
      });

      const cursor = document.querySelector<HTMLElement>("#agenticy-cursor");
      const cursorDot = document.querySelector<HTMLElement>("#agenticy-cursor-dot");
      if (cursor && cursorDot) {
        const cursorX = gsap.quickTo(cursor, "x", { duration: 0.25, ease: "power3.out" });
        const cursorY = gsap.quickTo(cursor, "y", { duration: 0.25, ease: "power3.out" });
        const dotX = gsap.quickTo(cursorDot, "x", { duration: 0.08, ease: "power2.out" });
        const dotY = gsap.quickTo(cursorDot, "y", { duration: 0.08, ease: "power2.out" });
        const moveCursor = (event: PointerEvent) => {
          cursorX(event.clientX - 18);
          cursorY(event.clientY - 18);
          dotX(event.clientX - 3);
          dotY(event.clientY - 3);
        };
        window.addEventListener("pointermove", moveCursor);
        cleanupTasks.push(() => window.removeEventListener("pointermove", moveCursor));
      }

      const bgCanvas = document.querySelector<HTMLCanvasElement>("#agenticy-bg");
      let animationFrame = 0;
      let bgRenderer: ThreeRenderer | undefined;
      let bgScene: ThreeScene | undefined;
      let bgCamera: ThreeCamera | undefined;
      let bgMaterial: ThreeMaterial | undefined;

      if (bgCanvas) {
        bgRenderer = new THREE.WebGLRenderer({
          canvas: bgCanvas,
          alpha: true,
          antialias: false,
        });
        bgRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
        bgScene = new THREE.Scene();
        bgCamera = new THREE.Camera();
        bgMaterial = new THREE.ShaderMaterial({
          transparent: true,
          uniforms: {
            uTime: { value: 0 },
            uPaper: { value: new THREE.Color("#f0eee9") },
            uInk: { value: new THREE.Color("#050508") },
          },
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = vec4(position.xy, 0.0, 1.0);
            }
          `,
          fragmentShader: `
            precision mediump float;
            varying vec2 vUv;
            uniform float uTime;
            uniform vec3 uPaper;
            uniform vec3 uInk;

            float hash(vec2 p) {
              return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
            }

            void main() {
              float grain = hash(vUv * vec2(680.0, 420.0) + uTime * 0.22);
              float pulse = sin((vUv.x + vUv.y) * 9.0 + uTime * 0.5) * 0.5 + 0.5;
              float vignette = smoothstep(0.96, 0.18, distance(vUv, vec2(0.5)));
              vec3 signal = mix(vec3(0.07, 0.55, 0.62), vec3(1.0, 0.35, 0.0), pulse * 0.12);
              vec3 haze = mix(uPaper, signal, vUv.y * 0.12);
              vec3 field = mix(haze, uInk, (1.0 - vignette) * 0.2);
              gl_FragColor = vec4(field + (grain - 0.5) * 0.045, 0.74);
            }
          `,
        });
        const plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMaterial);
        bgScene.add(plane);
      }

      const resizeCanvases = () => {
        if (bgRenderer) {
          bgRenderer.setSize(window.innerWidth, window.innerHeight, false);
        }
      };

      resizeCanvases();
      window.addEventListener("resize", resizeCanvases);
      cleanupTasks.push(() => window.removeEventListener("resize", resizeCanvases));

      const animate = (time: number) => {
        const elapsed = time * 0.001;

        if (bgMaterial?.uniforms && bgRenderer && bgScene && bgCamera) {
          bgMaterial.uniforms.uTime.value = elapsed;
          bgRenderer.render(bgScene, bgCamera);
        }

        animationFrame = window.requestAnimationFrame(animate);
      };

      animationFrame = window.requestAnimationFrame(animate);

      cleanupRef.current = () => {
        window.cancelAnimationFrame(animationFrame);
        cleanupTasks.forEach((task) => task());
        ctx.revert();
        ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
        bgMaterial?.dispose();
        bgRenderer?.dispose();
      };
    };

    void initialize();

    return () => {
      disposed = true;
      window.clearTimeout(waitTimer);
      cleanupRef.current();
      initializedRef.current = false;
    };
  }, []);

  return (
    <>
      <Script id="tailwind-cdn" src={SCRIPT_URLS.tailwind} strategy="afterInteractive" />

      <canvas id="agenticy-bg" className="pointer-events-none fixed inset-0 z-0 h-screen w-screen" />

      <svg
        className="noise-filter pointer-events-none fixed inset-0 z-[60] h-screen w-screen"
        aria-hidden="true"
      >
        <filter id="noiseFilter">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#noiseFilter)" opacity="0.14" />
      </svg>

      <svg
        id="agenticy-cursor"
        className="custom-cursor pointer-events-none fixed left-0 top-0 z-[80] hidden h-9 w-9 mix-blend-difference md:block"
        viewBox="0 0 36 36"
        aria-hidden="true"
      >
        <circle cx="18" cy="18" r="16" fill="none" stroke="white" strokeWidth="1" />
        <path d="M18 5v7M18 24v7M5 18h7M24 18h7" stroke="white" strokeWidth="1" />
      </svg>
      <span
        id="agenticy-cursor-dot"
        className="pointer-events-none fixed left-0 top-0 z-[81] hidden h-1.5 w-1.5 rounded-full bg-white mix-blend-difference md:block"
        aria-hidden="true"
      />

      <nav className="fixed left-0 top-0 z-50 flex w-full items-center justify-between px-5 py-5 text-white mix-blend-difference md:px-10">
        <a href="#hero" className="font-display-black text-xl uppercase leading-none tracking-normal">
          Agenticy
        </a>
        <div className="hidden items-center gap-9 text-[11px] font-bold uppercase tracking-[0.28em] md:flex">
          {navItems.map(([item, href]) => (
            <a key={item} href={`#${href}`} className="nav-link">
              {item}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <a className="nav-icon" aria-label="Email Agenticy" href="mailto:hello@agenticy.ai">
            <i data-lucide="mail" className="h-4 w-4" />
          </a>
          <a className="nav-icon" aria-label="Jump to systems" href="#systems">
            <i data-lucide="workflow" className="h-4 w-4" />
          </a>
          <a className="nav-icon md:hidden" aria-label="Jump to use cases" href="#use-cases">
            <i data-lucide="menu" className="h-4 w-4" />
          </a>
        </div>
      </nav>

      <main className="relative z-10 overflow-x-clip bg-[#f0eee9] text-[#111]">
        <section id="hero" className="relative h-[320vh] bg-[#050508]">
          <div className="sticky top-0 h-screen overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_64%_46%,rgba(34,211,238,0.2),transparent_32%),radial-gradient(circle_at_28%_78%,rgba(255,90,0,0.16),transparent_30%),linear-gradient(110deg,#050508_0%,#0a0a0c_58%,#11110e_100%)]" />
            <div className="absolute inset-0 opacity-35 [background-image:linear-gradient(rgba(240,238,233,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(240,238,233,0.08)_1px,transparent_1px)] [background-size:72px_72px]" />

            <div
              id="agentCore"
              className="absolute left-1/2 top-1/2 h-[min(76vw,760px)] w-[min(76vw,760px)] -translate-x-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              <div className="agent-orbit agent-orbit-a absolute inset-[4%] rounded-full border border-cyan-200/25" />
              <div className="agent-orbit agent-orbit-b absolute inset-[16%] rounded-full border border-orange-300/20" />
              <div className="absolute inset-[29%] rounded-full border border-white/12 bg-white/[0.035] shadow-[0_0_120px_rgba(34,211,238,0.16)] backdrop-blur-[1px]" />
              <span className="agent-node left-[12%] top-[38%]" />
              <span className="agent-node left-[31%] top-[12%]" />
              <span className="agent-node right-[16%] top-[28%]" />
              <span className="agent-node bottom-[15%] left-[39%]" />
              <span className="agent-node bottom-[29%] right-[10%]" />
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100">
                <path
                  d="M18 42 C32 18 56 18 74 33 S82 73 48 78 S7 62 18 42"
                  fill="none"
                  stroke="rgba(240,238,233,0.18)"
                  strokeWidth="0.35"
                />
                <path
                  d="M30 20 C46 40 62 43 82 35 M18 42 C40 50 57 57 72 75 M37 80 C42 58 48 40 56 24"
                  fill="none"
                  stroke="rgba(34,211,238,0.24)"
                  strokeWidth="0.3"
                />
              </svg>
            </div>

            <div className="absolute inset-0 z-20 grid grid-cols-1 items-end gap-8 px-5 pb-10 pt-24 md:grid-cols-[1.05fr_0.95fr] md:px-10 md:pb-14">
              <div className="hero-copy-line max-w-5xl self-center text-[#f0eee9]">
                <p className="section-label text-cyan-100/70">Agenticy | Custom-built Agentic AI experiences</p>
                <h1 className="font-serif-display mt-5 max-w-5xl text-[18vw] leading-[0.78] tracking-normal md:text-[9vw]">
                  Agents that do real work.
                </h1>
                <p className="mt-7 max-w-2xl text-base leading-7 text-white/62 md:text-lg">
                  At Agenticy we design and build bespoke agentic AI systems,
                  from voice agents running interviews to operational workflows
                  for VC firms, local businesses, and financial providers.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a
                    href="mailto:hello@agenticy.ai"
                    className="gs-te-cta inline-flex items-center justify-center gap-3 bg-cyan-200 px-5 py-4 text-xs font-black uppercase tracking-[0.24em] text-[#071014]"
                  >
                    Start a build
                    <i data-lucide="arrow-up-right" className="h-4 w-4" />
                  </a>
                  <a
                    href="#use-cases"
                    className="inline-flex items-center justify-center border border-white/20 px-5 py-4 text-xs font-black uppercase tracking-[0.24em] text-white/80"
                  >
                    See use cases
                  </a>
                </div>
              </div>

              <div
                id="heroSignalPanel"
                className="hero-copy-line ml-auto w-full max-w-[480px] border border-white/12 bg-white/[0.045] p-5 text-[#f0eee9] backdrop-blur-md"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="section-label text-white/48">Active build surface</span>
                  <span className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.24em] text-cyan-100">
                    <span className="h-2 w-2 rounded-full bg-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.8)]" />
                    Agent loop online
                  </span>
                </div>
                <div className="mt-5 grid gap-3">
                  {consoleRows.map(([code, label, state]) => (
                    <div key={code} className="grid grid-cols-[72px_1fr_auto] items-center gap-3 border border-white/8 bg-[#050508]/50 px-3 py-3">
                      <span className="text-[10px] font-black tracking-[0.22em] text-white/34">{code}</span>
                      <span className="text-sm font-semibold text-white/82">{label}</span>
                      <span className="text-[10px] font-black uppercase tracking-[0.18em] text-cyan-100/70">{state}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-center">
                  <div>
                    <p className="font-display-black text-3xl leading-none">01</p>
                    <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-white/38">Scope</p>
                  </div>
                  <div>
                    <p className="font-display-black text-3xl leading-none">14d</p>
                    <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-white/38">Prototype</p>
                  </div>
                  <div>
                    <p className="font-display-black text-3xl leading-none">Ops</p>
                    <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-white/38">Deploy</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="use-cases" className="relative h-[380vh] bg-[#f0eee9] text-[#111]">
          <div className="sticky top-0 flex h-screen flex-col justify-start overflow-hidden pt-24">
            <div className="px-5 md:px-10">
              <p className="section-label text-[#111]/50">Use cases</p>
              <h2 className="font-serif-display mt-4 max-w-5xl text-[16vw] leading-[0.78] md:text-[6.8vw]">
                Built around
                <br />
                your workflow
              </h2>
            </div>

            <div id="track-emq" className="mt-8 flex w-max gap-5 px-5 md:mt-10 md:gap-8 md:px-10">
              {useCases.map((frame, index) => (
                <article
                  key={frame.title}
                  className="gallery-card group w-[78vw] max-w-[430px] shrink-0 md:w-[34vw]"
                >
                  <div className={`${frame.clip} signal-card-visual relative aspect-[6/5] overflow-hidden bg-[#0a0a0c] p-5 text-[#f0eee9]`}>
                    <div className="relative z-10 flex h-full flex-col justify-between">
                      <div className="flex items-start justify-between">
                        <span className="rounded-full bg-[#f0eee9]/90 px-3 py-1 text-[10px] font-black uppercase tracking-[0.24em] text-[#111]">
                          0{index + 1}
                        </span>
                        <i data-lucide={frame.icon} className="h-8 w-8 text-cyan-100/80" />
                      </div>
                      <div>
                        <p className="section-label text-white/38">{frame.meta}</p>
                        <h3 className="font-display-black mt-4 text-2xl uppercase leading-[0.92] md:text-3xl">
                          {frame.title}
                        </h3>
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 flex items-start justify-between gap-5 border-t border-[#111]/20 pt-4">
                    <p className="text-sm leading-6 text-[#111]/58">{frame.detail}</p>
                    <i data-lucide="arrow-up-right" className="mt-1 h-5 w-5 shrink-0 opacity-40 transition group-hover:opacity-100" />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="systems"
          className="relative bg-[#0a0a0c] px-5 py-24 text-[#f0eee9] md:px-10 md:py-32"
        >
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.82fr_1.18fr]">
            <div className="lg:sticky lg:top-24 lg:h-fit">
              <p className="section-label text-orange-200">Delivery architecture</p>
              <h2 className="font-serif-display mt-5 text-[17vw] leading-[0.78] md:text-[7.4vw]">
                Reliable
                <br />
                autonomy
              </h2>
              <p className="mt-7 max-w-md text-base leading-7 text-white/56">
                Agenticy builds around the judgment, data, and constraints already
                inside the business, then ships workflows with clear controls,
                metrics, and handoff points.
              </p>
            </div>

            <div className="grid gap-6">
              <div className="relative min-h-[560px] overflow-hidden border border-white/12 bg-white/[0.04] p-5">
                <div className="absolute inset-0 opacity-60 [background-image:radial-gradient(circle_at_25%_25%,rgba(34,211,238,0.28),transparent_28%),radial-gradient(circle_at_82%_18%,rgba(255,90,0,0.16),transparent_30%),linear-gradient(rgba(240,238,233,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(240,238,233,0.07)_1px,transparent_1px)] [background-size:auto,auto,52px_52px,52px_52px]" />
                <div className="relative z-10 grid h-full min-h-[520px] gap-5 md:grid-cols-[0.95fr_1.05fr]">
                  <div className="flex flex-col justify-between border border-white/12 bg-[#0a0a0c]/76 p-5 backdrop-blur-md">
                    <div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[11px] font-black uppercase tracking-[0.26em] text-white/60">
                          Human review
                        </span>
                        <button
                          type="button"
                          onClick={() => setHumanReview((value) => !value)}
                          className={`relative h-7 w-14 border transition ${
                            humanReview
                              ? "border-cyan-300/70 bg-cyan-300/30"
                              : "border-white/20 bg-white/10"
                          }`}
                          aria-pressed={humanReview}
                        >
                          <span
                            className={`absolute top-1 h-5 w-5 bg-white transition ${
                              humanReview ? "left-8" : "left-1"
                            }`}
                          />
                        </button>
                      </div>
                      <div className="mt-7">
                        <div className="mb-3 flex items-end justify-between">
                          <span className="text-[11px] font-black uppercase tracking-[0.24em] text-white/45">
                            Autonomy level
                          </span>
                          <span className="font-display-black text-3xl text-white">{autonomy}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={autonomy}
                          style={{ "--slider-fill": `${autonomy}%` } as CSSProperties}
                          onChange={(event) => setAutonomy(Number(event.target.value))}
                          className="overdrive-slider w-full"
                          aria-label="Autonomy level"
                        />
                      </div>
                    </div>
                    <div className="mt-10 space-y-3 text-sm leading-6 text-white/58">
                      <p>Every agent has explicit jobs, tool permissions, data boundaries, and fallback behavior.</p>
                      <p>Production builds include dashboards for accuracy, review rates, and operational impact.</p>
                    </div>
                  </div>

                  <div className="grid content-between border border-white/12 bg-[#050508]/68 p-5 backdrop-blur-md">
                    <div>
                      <p className="section-label text-cyan-100/62">Runbook</p>
                      <h3 className="font-display-black mt-4 text-4xl uppercase leading-[0.88] text-white">
                        Scope.
                        <br />
                        Prototype.
                        <br />
                        Deploy.
                      </h3>
                    </div>
                    <div className="mt-8 grid gap-3">
                      {consoleRows.map(([code, label, state]) => (
                        <div
                          key={`${code}-${label}`}
                          className="grid grid-cols-[72px_1fr_auto] items-center gap-3 border border-white/8 px-3 py-3"
                        >
                          <span className="text-[10px] font-black tracking-[0.22em] text-white/34">{code}</span>
                          <span className="text-sm font-semibold text-white/82">{label}</span>
                          <span className="text-[10px] font-black uppercase tracking-[0.18em] text-cyan-100/70">{state}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-3">
                {architectureItems.map(([title, detail]) => (
                  <article
                    key={title}
                    className="architecture-item group grid gap-4 border border-white/10 px-5 py-5 transition duration-300 hover:border-white/40 hover:bg-white/[0.08] md:grid-cols-[0.72fr_1fr_auto]"
                  >
                    <h3 className="text-xl font-semibold text-white/60 transition group-hover:text-white">
                      {title}
                    </h3>
                    <p className="text-sm leading-6 text-white/42 transition group-hover:text-white/76">
                      {detail}
                    </p>
                    <i
                      data-lucide="arrow-up-right"
                      className="h-5 w-5 opacity-0 transition group-hover:opacity-100"
                    />
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <footer className="relative border-t border-[#111]/12 bg-[#f0eee9] px-5 py-10 text-[#111] md:px-10">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-display-black text-4xl uppercase leading-none">Agenticy</p>
              <p className="mt-3 text-xs font-bold uppercase tracking-[0.24em] text-[#111]/45">
                Custom agentic AI experiences / Voice agents / Workflows / Operations
              </p>
            </div>
            <a
              href="mailto:hello@agenticy.ai"
              className="gs-te-cta inline-flex w-fit items-center gap-3 bg-[#111] px-5 py-4 text-xs font-black uppercase tracking-[0.24em] text-[#f0eee9]"
            >
              Build with Agenticy
              <i data-lucide="arrow-up-right" className="h-4 w-4" />
            </a>
          </div>
        </footer>
      </main>
    </>
  );
}
