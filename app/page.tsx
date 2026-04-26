"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type AppId = "about" | "projects" | "toolbox" | "contact";
type ResizeEdge = "e" | "s" | "se";

type WindowBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type DesktopApp = {
  id: AppId;
  label: string;
  icon: string;
  accent: string;
  title: string;
  defaultBounds: WindowBounds;
  content: React.ReactNode;
};

type InteractionState =
  | {
      type: "drag";
      id: AppId;
      startX: number;
      startY: number;
      initialBounds: WindowBounds;
    }
  | {
      type: "resize";
      id: AppId;
      edge: ResizeEdge;
      startX: number;
      startY: number;
      initialBounds: WindowBounds;
    };

type PersistedDesktopState = {
  activeApp: AppId;
  openApps: AppId[];
  windowBounds: Record<AppId, WindowBounds>;
};

const STORAGE_KEY = "navaneeth-os-layout-v1";
const MIN_WINDOW_WIDTH = 320;
const MIN_WINDOW_HEIGHT = 220;

const panelClass =
  "border-2 border-[#f7e3bf] bg-[rgba(255,239,213,0.72)] shadow-[inset_-2px_-2px_0_#d79a63,inset_2px_2px_0_#fff7e7,4px_4px_0_rgba(118,60,24,0.18)] backdrop-blur-[2px]";

const pixelFontClass = "font-[family-name:var(--font-pixel)]";

const iconLabelClass = `${pixelFontClass} inline-block bg-[rgba(255,241,217,0.88)] px-[0.45rem] py-1 text-[0.52rem] leading-[1.4] uppercase text-[#6a381a]`;

const buttonBaseClass = `${pixelFontClass} border-2 border-[#f9e5c8] px-[0.9rem] py-2 text-[0.55rem] uppercase text-[#65391f] shadow-[inset_-2px_-2px_0_#9c5d36,inset_2px_2px_0_#ffeacc] transition-transform duration-100 hover:-translate-y-px`;

const apps: DesktopApp[] = [
  {
    id: "about",
    label: "About Me",
    icon: ":-)",
    accent: "#ffcf77",
    title: "C:/NAVANEETH/ABOUT.EXE",
    defaultBounds: { x: 40, y: 40, width: 410, height: 300 },
    content: (
      <div className="space-y-4">
        <p>
          I build interfaces that feel tactile, story-driven, and a little
          strange in the best way.
        </p>
        <p>
          This portfolio is designed like a nostalgic operating system: each
          window is a different part of my work, process, and personality.
        </p>
        <div className="grid gap-2 text-[#69492f] sm:grid-cols-2">
          <div className={`${panelClass} p-3`}>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#8a5b34]">
              Focus
            </p>
            <p className="mt-2 text-xl">Frontend systems</p>
          </div>
          <div className={`${panelClass} p-3`}>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#8a5b34]">
              Vibe
            </p>
            <p className="mt-2 text-xl">Warm, playful, intentional</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "projects",
    label: "Projects",
    icon: "[]",
    accent: "#f29f67",
    title: "C:/NAVANEETH/PROJECTS.EXE",
    defaultBounds: { x: 360, y: 120, width: 470, height: 360 },
    content: (
      <div className="space-y-3">
        {[
          {
            name: "Pixel Portfolio OS",
            summary: "Desktop-style personal site with app windows and a taskbar.",
          },
          {
            name: "Interactive Campaign Pages",
            summary: "Launch pages with motion-heavy storytelling and character.",
          },
          {
            name: "Product UI Systems",
            summary: "Reusable component patterns built for fast iteration.",
          },
        ].map((project) => (
          <div
            key={project.name}
            className={`${panelClass} flex items-start justify-between gap-3 p-3`}
          >
            <div>
              <p className="text-lg text-[#4f2e1a]">{project.name}</p>
              <p className="text-base leading-5 text-[#7d5a3b]">
                {project.summary}
              </p>
            </div>
            <span
              className={`${pixelFontClass} border-2 border-[#ffe4c4] bg-[#bf6c40] px-2 py-[0.2rem] text-[0.55rem] text-[#fff2de] shadow-[inset_-2px_-2px_0_#8c4d2f,inset_2px_2px_0_#df9a67]`}
            >
              OPEN
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "toolbox",
    label: "Toolbox",
    icon: "{}",
    accent: "#d97757",
    title: "C:/NAVANEETH/TOOLBOX.EXE",
    defaultBounds: { x: 120, y: 380, width: 390, height: 290 },
    content: (
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          "Next.js",
          "React",
          "TypeScript",
          "Design systems",
          "Motion design",
          "Creative frontend",
        ].map((item) => (
          <div key={item} className={`${panelClass} p-3 text-lg text-[#5f3e25]`}>
            {item}
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "contact",
    label: "Contact",
    icon: "@",
    accent: "#ffb38a",
    title: "C:/NAVANEETH/CONTACT.EXE",
    defaultBounds: { x: 860, y: 90, width: 360, height: 300 },
    content: (
      <div className="space-y-4">
        <p>
          If you want a website that feels less like a template and more like a
          world, let&apos;s talk.
        </p>
        <div className="space-y-2">
          <a
            className="block border-b-2 border-dotted border-[#8b4f2d] text-[#60361f] transition-colors hover:text-[#a24d20]"
            href="mailto:hello@yourdomain.com"
          >
            hello@yourdomain.com
          </a>
          <a
            className="block border-b-2 border-dotted border-[#8b4f2d] text-[#60361f] transition-colors hover:text-[#a24d20]"
            href="https://github.com"
          >
            github.com/navaneeth
          </a>
          <a
            className="block border-b-2 border-dotted border-[#8b4f2d] text-[#60361f] transition-colors hover:text-[#a24d20]"
            href="https://linkedin.com"
          >
            linkedin.com/in/navaneeth
          </a>
        </div>
      </div>
    ),
  },
];

const initialOpen: AppId[] = ["about", "projects", "contact"];
const appIds = apps.map((app) => app.id);

const defaultWindowBounds = apps.reduce(
  (acc, app) => {
    acc[app.id] = app.defaultBounds;
    return acc;
  },
  {} as Record<AppId, WindowBounds>,
);

function clampWindowBounds(bounds: WindowBounds, area: DOMRect | null): WindowBounds {
  if (!area) {
    return bounds;
  }

  const maxWidth = Math.max(MIN_WINDOW_WIDTH, area.width - 12);
  const maxHeight = Math.max(MIN_WINDOW_HEIGHT, area.height - 12);
  const width = Math.min(Math.max(bounds.width, MIN_WINDOW_WIDTH), maxWidth);
  const height = Math.min(Math.max(bounds.height, MIN_WINDOW_HEIGHT), maxHeight);
  const x = Math.min(Math.max(bounds.x, 0), Math.max(0, area.width - width));
  const y = Math.min(Math.max(bounds.y, 0), Math.max(0, area.height - height));

  return {
    x,
    y,
    width,
    height,
  };
}

function isAppId(value: unknown): value is AppId {
  return typeof value === "string" && appIds.includes(value as AppId);
}

function isWindowBounds(value: unknown): value is WindowBounds {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.x === "number" &&
    typeof candidate.y === "number" &&
    typeof candidate.width === "number" &&
    typeof candidate.height === "number"
  );
}

function parsePersistedState(raw: string): PersistedDesktopState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedDesktopState>;

    if (!parsed || !Array.isArray(parsed.openApps) || !isAppId(parsed.activeApp)) {
      return null;
    }

    const openApps = parsed.openApps.filter(isAppId);
    const nextBounds = { ...defaultWindowBounds };

    if (parsed.windowBounds && typeof parsed.windowBounds === "object") {
      for (const id of appIds) {
        const candidate = parsed.windowBounds[id];
        if (isWindowBounds(candidate)) {
          nextBounds[id] = candidate;
        }
      }
    }

    return {
      activeApp: parsed.activeApp,
      openApps,
      windowBounds: nextBounds,
    };
  } catch {
    return null;
  }
}

export default function Home() {
  const desktopRef = useRef<HTMLDivElement>(null);
  const interactionRef = useRef<InteractionState | null>(null);
  const [openApps, setOpenApps] = useState<AppId[]>(initialOpen);
  const [activeApp, setActiveApp] = useState<AppId>("projects");
  const [windowBounds, setWindowBounds] =
    useState<Record<AppId, WindowBounds>>(defaultWindowBounds);
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);

  const openSet = useMemo(() => new Set(openApps), [openApps]);

  function focusApp(id: AppId) {
    setOpenApps((current) => {
      if (!current.includes(id)) {
        return [...current, id];
      }

      const next = current.filter((appId) => appId !== id);
      return [...next, id];
    });
    setActiveApp(id);
  }

  function launchApp(id: AppId) {
    focusApp(id);
  }

  function closeApp(id: AppId) {
    setOpenApps((current) => {
      const remaining = current.filter((appId) => appId !== id);
      setActiveApp((currentActive) =>
        currentActive === id ? (remaining.at(-1) ?? "about") : currentActive,
      );
      return remaining;
    });
  }

  function updateBounds(id: AppId, nextBounds: WindowBounds) {
    setWindowBounds((current) => ({
      ...current,
      [id]: nextBounds,
    }));
  }

  function startDrag(event: React.PointerEvent<HTMLDivElement>, id: AppId) {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    focusApp(id);
    interactionRef.current = {
      type: "drag",
      id,
      startX: event.clientX,
      startY: event.clientY,
      initialBounds: windowBounds[id],
    };
    setIsInteracting(true);
  }

  function startResize(
    event: React.PointerEvent<HTMLDivElement>,
    id: AppId,
    edge: ResizeEdge,
  ) {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    focusApp(id);
    interactionRef.current = {
      type: "resize",
      id,
      edge,
      startX: event.clientX,
      startY: event.clientY,
      initialBounds: windowBounds[id],
    };
    setIsInteracting(true);
  }

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const persisted = raw ? parsePersistedState(raw) : null;

      if (persisted) {
        setOpenApps(
          persisted.openApps.length > 0 ? persisted.openApps : initialOpen,
        );
        setActiveApp(persisted.activeApp);
        setWindowBounds(persisted.windowBounds);
      }

      setHasLoadedStorage(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hasLoadedStorage) {
      return;
    }

    const snapshot: PersistedDesktopState = {
      activeApp,
      openApps,
      windowBounds,
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  }, [activeApp, hasLoadedStorage, openApps, windowBounds]);

  useEffect(() => {
    function clampAllBounds() {
      const area = desktopRef.current?.getBoundingClientRect() ?? null;
      setWindowBounds((current) => {
        let changed = false;
        const next = { ...current };

        for (const id of appIds) {
          const clamped = clampWindowBounds(current[id], area);
          if (
            clamped.x !== current[id].x ||
            clamped.y !== current[id].y ||
            clamped.width !== current[id].width ||
            clamped.height !== current[id].height
          ) {
            next[id] = clamped;
            changed = true;
          }
        }

        return changed ? next : current;
      });
    }

    const frame = window.requestAnimationFrame(clampAllBounds);
    window.addEventListener("resize", clampAllBounds);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", clampAllBounds);
    };
  }, []);

  useEffect(() => {
    function endInteraction() {
      interactionRef.current = null;
      setIsInteracting(false);
    }

    function handlePointerMove(event: PointerEvent) {
      const interaction = interactionRef.current;
      const area = desktopRef.current?.getBoundingClientRect() ?? null;

      if (!interaction || !area) {
        return;
      }

      const deltaX = event.clientX - interaction.startX;
      const deltaY = event.clientY - interaction.startY;

      if (interaction.type === "drag") {
        updateBounds(
          interaction.id,
          clampWindowBounds(
            {
              ...interaction.initialBounds,
              x: interaction.initialBounds.x + deltaX,
              y: interaction.initialBounds.y + deltaY,
            },
            area,
          ),
        );
        return;
      }

      const nextWidth =
        interaction.edge === "s"
          ? interaction.initialBounds.width
          : interaction.initialBounds.width + deltaX;
      const nextHeight =
        interaction.edge === "e"
          ? interaction.initialBounds.height
          : interaction.initialBounds.height + deltaY;

      updateBounds(
        interaction.id,
        clampWindowBounds(
          {
            ...interaction.initialBounds,
            width: nextWidth,
            height: nextHeight,
          },
          area,
        ),
      );
    }

    function handlePointerUp() {
      endInteraction();
    }

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      endInteraction();
    };
  }, []);

  return (
    <main
      className={`relative min-h-screen overflow-hidden bg-[#f6c58b] text-[#442914] ${
        isInteracting ? "select-none" : ""
      }`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,243,207,0.85),_rgba(255,198,139,0.35)_34%,_transparent_60%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,_rgba(255,240,214,0.15)_0,_rgba(255,240,214,0.15)_1px,_transparent_1px,_transparent_24px),linear-gradient(to_right,_rgba(140,83,39,0.08)_0,_rgba(140,83,39,0.08)_1px,_transparent_1px,_transparent_24px)] bg-[size:24px_24px]" />

      <section className="relative z-10 flex min-h-screen flex-col">
        <header className="flex items-center justify-between px-4 py-3 sm:px-6">
          <div className={`${panelClass} px-3 py-2`}>
            <p
              className={`${pixelFontClass} text-[10px] uppercase tracking-[0.24em] text-[#8a5b34]`}
            >
              NAVANEETH OS
            </p>
            <p className="mt-1 text-xl leading-none">Frontend Portfolio 95</p>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <div className={`${panelClass} px-3 py-2 text-right`}>
              <p
                className={`${pixelFontClass} text-[10px] uppercase tracking-[0.2em] text-[#8a5b34]`}
              >
                Status
              </p>
              <p className="text-lg">Available for design-forward builds</p>
            </div>
          </div>
        </header>

        <div
          ref={desktopRef}
          className="relative flex-1 overflow-hidden px-4 pb-24 pt-4 sm:px-6"
        >
          <div className="absolute right-6 top-6 hidden h-36 w-36 md:block">
            <div className="absolute right-0 top-0 h-full w-full border-4 border-[#fff1cf] bg-[linear-gradient(90deg,transparent_14%,#ffd768_14%_24%,transparent_24%_30%,#ffd768_30%_40%,transparent_40%_46%,#ffd768_46%_56%,transparent_56%_62%,#ffd768_62%_72%,transparent_72%_78%,#ffd768_78%_88%,transparent_88%),linear-gradient(transparent_14%,#ffe795_14%_24%,transparent_24%_30%,#ffe795_30%_40%,transparent_40%_46%,#ffe795_46%_56%,transparent_56%_62%,#ffe795_62%_72%,transparent_72%_78%,#ffe795_78%_88%,transparent_88%),linear-gradient(135deg,#ffec9d_0%,#ffbf5f_75%,#d67236_100%)] shadow-[inset_-6px_-6px_0_rgba(221,127,54,0.5),8px_8px_0_rgba(126,74,34,0.2)]" />
          </div>

          <div className="relative z-10 grid max-w-[10rem] gap-4">
            {apps.map((app) => {
              const isOpen = openSet.has(app.id);
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => launchApp(app.id)}
                  className="w-[6.5rem] text-center transition-transform duration-100 hover:-translate-y-0.5"
                >
                  <span
                    className={`${pixelFontClass} grid h-[4.5rem] w-[4.5rem] place-items-center border-[3px] border-[#fff1d7] text-base text-[#6b3417] shadow-[inset_-4px_-4px_0_#d18a55,inset_4px_4px_0_#fff9ee,5px_5px_0_rgba(110,58,27,0.18)]`}
                    style={{ backgroundColor: app.accent }}
                  >
                    {app.icon}
                  </span>
                  <span className={`${iconLabelClass} mt-[0.6rem]`}>
                    {app.label}
                    {isOpen ? " *" : ""}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pointer-events-none absolute inset-0">
            {openApps.map((appId, index) => {
              const app = apps.find((entry) => entry.id === appId);

              if (!app) {
                return null;
              }

              const isActive = activeApp === app.id;
              const bounds = windowBounds[app.id];

              return (
                <article
                  key={app.id}
                  className="pointer-events-auto absolute"
                  style={{
                    left: bounds.x,
                    top: bounds.y,
                    width: bounds.width,
                    height: bounds.height,
                    zIndex: 20 + index,
                  }}
                  onMouseDown={() => focusApp(app.id)}
                >
                  <div
                    className={`relative h-full border-[3px] border-[#f8dec0] bg-[#f5d7ab] shadow-[inset_-3px_-3px_0_#c57d4a,inset_3px_3px_0_#fff7ea,10px_10px_0_rgba(123,65,28,0.2)] ${
                      isActive ? "opacity-100" : "opacity-95"
                    }`}
                  >
                    <div
                      className="flex cursor-move select-none touch-none items-center justify-between gap-4 border-b-[3px] border-[#f3c28a] bg-[linear-gradient(90deg,#b86637_0%,#d3834a_52%,#f0bc7f_100%)] px-3 py-[0.7rem]"
                      onPointerDown={(event) => startDrag(event, app.id)}
                    >
                      <div>
                        <p
                          className={`${pixelFontClass} text-[9px] uppercase tracking-[0.22em] text-[#fff4d8]`}
                        >
                          Running
                        </p>
                        <p className="text-lg leading-none text-[#fff6e5]">
                          {app.title}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => closeApp(app.id)}
                        className={`${pixelFontClass} min-h-8 min-w-8 border-2 border-[#ffd9b2] bg-[#7d3f25] text-[0.6rem] text-[#fff6e6] shadow-[inset_-2px_-2px_0_#4f2414,inset_2px_2px_0_#bb7a53] transition-transform duration-100 hover:-translate-y-px`}
                        aria-label={`Close ${app.label}`}
                      >
                        X
                      </button>
                    </div>

                    <div className="h-[calc(100%-54px)] overflow-auto p-4 text-[1.75rem] leading-[1.1]">
                      {app.content}
                    </div>

                    <div
                      className="absolute inset-y-4 right-0 w-3 cursor-e-resize touch-none"
                      onPointerDown={(event) => startResize(event, app.id, "e")}
                    />
                    <div
                      className="absolute inset-x-4 bottom-0 h-3 cursor-s-resize touch-none"
                      onPointerDown={(event) => startResize(event, app.id, "s")}
                    />
                    <div
                      className="absolute bottom-0 right-0 h-5 w-5 cursor-se-resize touch-none"
                      onPointerDown={(event) => startResize(event, app.id, "se")}
                    >
                      <div className="absolute bottom-1 right-1 h-2 w-2 border-b-2 border-r-2 border-[#8d532d]" />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <footer className="relative z-20 border-t-2 border-[#fbe0bc] bg-[#b46a3f] px-3 py-2 shadow-[0_-4px_0_#8b4f2d]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={`${buttonBaseClass} bg-[#edb679]`}
            >
              Start
            </button>
            {apps.map((app) => {
              const isOpen = openSet.has(app.id);

              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => launchApp(app.id)}
                  className={`${buttonBaseClass} ${
                    isOpen ? "bg-[#f3d7ab]" : "bg-[#d89a68]"
                  }`}
                >
                  {app.label}
                </button>
              );
            })}
            <div className={`${panelClass} ml-auto px-3 py-2 text-lg`}>
              24-bit Warm Mode
            </div>
          </div>
        </footer>
      </section>
    </main>
  );
}
