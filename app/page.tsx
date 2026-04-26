"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AboutApp } from "./components/apps/AboutApp";
import { ContactApp } from "./components/apps/ContactApp";
import {
  SettingsApp,
  type ThemeOption,
  type WallpaperOption,
} from "./components/apps/SettingsApp";
import { ToolboxApp } from "./components/apps/ToolboxApp";
import { ProjectsApp } from "./components/apps/ProjectsApp";
import {
  pixelFontClass,
  type AppThemeSurface,
} from "./components/apps/shared";

type AppId = "about" | "projects" | "toolbox" | "contact" | "settings";
type ResizeEdge = "e" | "s" | "se";
type ThemeId = "apricot" | "sage" | "nightfall";
type WallpaperId = "grid" | "sunset" | "tiles";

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
    }
  | {
      type: "icon-drag";
      id: AppId;
      startX: number;
      startY: number;
      initialSlot: number;
    };

type PersistedDesktopState = {
  activeApp: AppId;
  openApps: AppId[];
  minimizedApps: AppId[];
  maximizedApps: AppId[];
  windowBounds: Record<AppId, WindowBounds>;
  iconSlots: Record<AppId, number>;
  themeId?: ThemeId;
  wallpaperId?: WallpaperId;
};

type ThemeConfig = {
  id: ThemeId;
  label: string;
  desktopClass: string;
  radialClass: string;
  panelClass: string;
  bodyTextClass: string;
  mutedTextClass: string;
  labelTextClass: string;
  badgeClass: string;
  badgeTextClass: string;
  linkClass: string;
  taskbarClass: string;
  taskbarBorderClass: string;
  taskbarShadowClass: string;
  iconLabelClass: string;
  iconSurfaceClass: string;
  iconFrameClass: string;
  iconTextClass: string;
  windowFrameClass: string;
  windowTitlebarClass: string;
  windowMetaTextClass: string;
  windowTitleTextClass: string;
  closeButtonClass: string;
  resizeGripClass: string;
  swatchClass: string;
};

type WallpaperConfig = {
  id: WallpaperId;
  label: string;
  overlayClass: string;
  previewClass: string;
};

const STORAGE_KEY = "navaneeth-os-layout-v2";
const MIN_WINDOW_WIDTH = 320;
const MIN_WINDOW_HEIGHT = 220;
const ICON_SLOT_WIDTH = 112;
const ICON_SLOT_HEIGHT = 116;
const ICON_LEFT_PADDING = 12;
const ICON_TOP_PADDING = 12;

const iconLabelClass = `${pixelFontClass} inline-block bg-[rgba(255,241,217,0.88)] px-[0.45rem] py-1 text-[0.52rem] leading-[1.4] uppercase text-[#6a381a]`;
const buttonBaseClass = `${pixelFontClass} border-2 border-[#f9e5c8] px-[0.9rem] py-2 text-[0.55rem] uppercase text-[#65391f] shadow-[inset_-2px_-2px_0_#9c5d36,inset_2px_2px_0_#ffeacc] transition-transform duration-100 hover:-translate-y-px`;

const themeOptions: ThemeConfig[] = [
  {
    id: "apricot",
    label: "Apricot 95",
    desktopClass: "bg-[#f6c58b] text-[#442914]",
    radialClass:
      "bg-[radial-gradient(circle_at_top,_rgba(255,243,207,0.85),_rgba(255,198,139,0.35)_34%,_transparent_60%)]",
    panelClass:
      "border-2 border-[#f7e3bf] bg-[rgba(255,239,213,0.72)] shadow-[inset_-2px_-2px_0_#d79a63,inset_2px_2px_0_#fff7e7,4px_4px_0_rgba(118,60,24,0.18)] backdrop-blur-[2px]",
    bodyTextClass: "text-[#5f3e25]",
    mutedTextClass: "text-[#69492f]",
    labelTextClass: "text-[#8a5b34]",
    badgeClass:
      "border-2 border-[#ffe4c4] bg-[#bf6c40] shadow-[inset_-2px_-2px_0_#8c4d2f,inset_2px_2px_0_#df9a67]",
    badgeTextClass: "text-[#fff2de]",
    linkClass: "border-[#8b4f2d] text-[#60361f] hover:text-[#a24d20]",
    taskbarClass: "bg-[#b46a3f]",
    taskbarBorderClass: "border-[#fbe0bc]",
    taskbarShadowClass: "shadow-[0_-4px_0_#8b4f2d]",
    iconLabelClass: "bg-[rgba(255,241,217,0.88)] text-[#6a381a]",
    iconSurfaceClass: "bg-[#f0c98d]",
    iconFrameClass:
      "border-[#fff1d7] shadow-[inset_-4px_-4px_0_#d18a55,inset_4px_4px_0_#fff9ee,5px_5px_0_rgba(110,58,27,0.18)]",
    iconTextClass: "text-[#6b3417]",
    windowFrameClass:
      "border-[#f8dec0] bg-[#f5d7ab] shadow-[inset_-3px_-3px_0_#c57d4a,inset_3px_3px_0_#fff7ea,10px_10px_0_rgba(123,65,28,0.2)]",
    windowTitlebarClass:
      "border-[#f3c28a] bg-[linear-gradient(90deg,#b86637_0%,#d3834a_52%,#f0bc7f_100%)]",
    windowMetaTextClass: "text-[#fff4d8]",
    windowTitleTextClass: "text-[#fff6e5]",
    closeButtonClass:
      "border-[#ffd9b2] bg-[#7d3f25] text-[#fff6e6] shadow-[inset_-2px_-2px_0_#4f2414,inset_2px_2px_0_#bb7a53]",
    resizeGripClass: "border-[#8d532d]",
    swatchClass: "bg-[linear-gradient(135deg,#fff1cf_0%,#f3b56b_52%,#b46a3f_100%)]",
  },
  {
    id: "sage",
    label: "Sage Disk",
    desktopClass: "bg-[#b7c69d] text-[#25311a]",
    radialClass:
      "bg-[radial-gradient(circle_at_top,_rgba(244,247,220,0.9),_rgba(179,203,150,0.38)_34%,_transparent_60%)]",
    panelClass:
      "border-2 border-[#dfe8c6] bg-[rgba(236,245,212,0.72)] shadow-[inset_-2px_-2px_0_#98ad78,inset_2px_2px_0_#f6fbe8,4px_4px_0_rgba(54,74,34,0.16)] backdrop-blur-[2px]",
    bodyTextClass: "text-[#324423]",
    mutedTextClass: "text-[#4d6537]",
    labelTextClass: "text-[#5d7246]",
    badgeClass:
      "border-2 border-[#edf5d7] bg-[#6f8651] shadow-[inset_-2px_-2px_0_#4d6037,inset_2px_2px_0_#a2ba84]",
    badgeTextClass: "text-[#f3f8e7]",
    linkClass: "border-[#64784b] text-[#324423] hover:text-[#4d6537]",
    taskbarClass: "bg-[#6b7c4d]",
    taskbarBorderClass: "border-[#dfe8c6]",
    taskbarShadowClass: "shadow-[0_-4px_0_#4b5a34]",
    iconLabelClass: "bg-[rgba(236,245,212,0.9)] text-[#42552f]",
    iconSurfaceClass: "bg-[#c9d7a8]",
    iconFrameClass:
      "border-[#e5eed0] shadow-[inset_-4px_-4px_0_#91a46f,inset_4px_4px_0_#fbfff3,5px_5px_0_rgba(57,73,37,0.18)]",
    iconTextClass: "text-[#40582d]",
    windowFrameClass:
      "border-[#dce6c2] bg-[#d2dfb8] shadow-[inset_-3px_-3px_0_#8fa16d,inset_3px_3px_0_#f7fce8,10px_10px_0_rgba(58,72,39,0.18)]",
    windowTitlebarClass:
      "border-[#bccf98] bg-[linear-gradient(90deg,#5c6e40_0%,#7a9060_52%,#a9bc87_100%)]",
    windowMetaTextClass: "text-[#eef6dc]",
    windowTitleTextClass: "text-[#f8fde9]",
    closeButtonClass:
      "border-[#edf6d5] bg-[#4c5c37] text-[#f4fae8] shadow-[inset_-2px_-2px_0_#303d23,inset_2px_2px_0_#79925a]",
    resizeGripClass: "border-[#54673d]",
    swatchClass: "bg-[linear-gradient(135deg,#eef5d5_0%,#b7c69d_52%,#6b7c4d_100%)]",
  },
  {
    id: "nightfall",
    label: "Nightfall",
    desktopClass: "bg-[#44516c] text-[#f4e8d0]",
    radialClass:
      "bg-[radial-gradient(circle_at_top,_rgba(216,221,235,0.52),_rgba(84,99,132,0.36)_34%,_transparent_60%)]",
    panelClass:
      "border-2 border-[#cfd8e7] bg-[rgba(221,228,241,0.2)] shadow-[inset_-2px_-2px_0_#5f6c87,inset_2px_2px_0_#edf1f8,4px_4px_0_rgba(18,24,38,0.18)] backdrop-blur-[2px]",
    bodyTextClass: "text-[#eef2fb]",
    mutedTextClass: "text-[#dbe1f0]",
    labelTextClass: "text-[#bcc6dc]",
    badgeClass:
      "border-2 border-[#dde5f5] bg-[#55637f] shadow-[inset_-2px_-2px_0_#2f394b,inset_2px_2px_0_#7a88a7]",
    badgeTextClass: "text-[#f1f4fb]",
    linkClass: "border-[#bcc6dc] text-[#eef2fb] hover:text-[#dbe1f0]",
    taskbarClass: "bg-[#2d3550]",
    taskbarBorderClass: "border-[#d7dced]",
    taskbarShadowClass: "shadow-[0_-4px_0_#1e2437]",
    iconLabelClass: "bg-[rgba(221,228,241,0.42)] text-[#111111]",
    iconSurfaceClass: "bg-[#7382a1]",
    iconFrameClass:
      "border-[#dde3f0] shadow-[inset_-4px_-4px_0_#5d6c87,inset_4px_4px_0_#eff3fb,5px_5px_0_rgba(18,24,38,0.2)]",
    iconTextClass: "text-[#f3f6fd]",
    windowFrameClass:
      "border-[#d4dbea] bg-[#8894ae] shadow-[inset_-3px_-3px_0_#55617b,inset_3px_3px_0_#eff2f8,10px_10px_0_rgba(14,20,34,0.22)]",
    windowTitlebarClass:
      "border-[#b5c0d8] bg-[linear-gradient(90deg,#35405b_0%,#55617e_52%,#8796b7_100%)]",
    windowMetaTextClass: "text-[#dbe3f4]",
    windowTitleTextClass: "text-[#f7f9fd]",
    closeButtonClass:
      "border-[#dce4f3] bg-[#374158] text-[#f7f9fd] shadow-[inset_-2px_-2px_0_#20283a,inset_2px_2px_0_#63718f]",
    resizeGripClass: "border-[#4c5770]",
    swatchClass: "bg-[linear-gradient(135deg,#d7dced_0%,#657494_52%,#2d3550_100%)]",
  },
];

const wallpaperOptions: WallpaperConfig[] = [
  {
    id: "grid",
    label: "Grid",
    overlayClass:
      "bg-[linear-gradient(to_bottom,_rgba(255,240,214,0.15)_0,_rgba(255,240,214,0.15)_1px,_transparent_1px,_transparent_24px),linear-gradient(to_right,_rgba(140,83,39,0.08)_0,_rgba(140,83,39,0.08)_1px,_transparent_1px,_transparent_24px)] bg-[size:24px_24px]",
    previewClass:
      "bg-[linear-gradient(to_bottom,_rgba(255,240,214,0.3)_0,_rgba(255,240,214,0.3)_1px,_transparent_1px,_transparent_12px),linear-gradient(to_right,_rgba(140,83,39,0.18)_0,_rgba(140,83,39,0.18)_1px,_transparent_1px,_transparent_12px)] bg-[size:12px_12px] bg-[#f4cf98]",
  },
  {
    id: "sunset",
    label: "Sunset",
    overlayClass:
      "bg-[linear-gradient(180deg,rgba(255,255,255,0.06),transparent_28%,rgba(255,194,133,0.14)_80%),linear-gradient(135deg,transparent_0_35%,rgba(255,227,170,0.18)_35%_41%,transparent_41%_100%)]",
    previewClass:
      "bg-[linear-gradient(180deg,#fff2ca_0%,#f2b36c_48%,#cb6e3c_100%)]",
  },
  {
    id: "tiles",
    label: "Tiles",
    overlayClass:
      "bg-[linear-gradient(45deg,rgba(255,235,205,0.09)_25%,transparent_25%_75%,rgba(255,235,205,0.09)_75%),linear-gradient(45deg,rgba(158,97,53,0.1)_25%,transparent_25%_75%,rgba(158,97,53,0.1)_75%)] bg-[size:32px_32px] bg-[position:0_0,16px_16px]",
    previewClass:
      "bg-[linear-gradient(45deg,rgba(255,235,205,0.4)_25%,transparent_25%_75%,rgba(255,235,205,0.4)_75%),linear-gradient(45deg,rgba(158,97,53,0.28)_25%,transparent_25%_75%,rgba(158,97,53,0.28)_75%)] bg-[size:16px_16px] bg-[position:0_0,8px_8px] bg-[#dcab77]",
  },
];

const apps: DesktopApp[] = [
  {
    id: "about",
    label: "About Me",
    icon: "",
    accent: "#ffcf77",
    title: "C:/NAVANEETH/ABOUT.EXE",
    defaultBounds: { x: 40, y: 40, width: 410, height: 300 },
  },
  {
    id: "projects",
    label: "Projects",
    icon: "[]",
    accent: "#f29f67",
    title: "C:/NAVANEETH/PROJECTS.EXE",
    defaultBounds: { x: 360, y: 120, width: 470, height: 360 },
  },
  {
    id: "toolbox",
    label: "Toolbox",
    icon: "{}",
    accent: "#d97757",
    title: "C:/NAVANEETH/TOOLBOX.EXE",
    defaultBounds: { x: 120, y: 380, width: 390, height: 290 },
  },
  {
    id: "contact",
    label: "Contact",
    icon: "@",
    accent: "#ffb38a",
    title: "C:/NAVANEETH/CONTACT.EXE",
    defaultBounds: { x: 860, y: 90, width: 360, height: 300 },
  },
  {
    id: "settings",
    label: "Settings",
    icon: "##",
    accent: "#ecd28f",
    title: "C:/NAVANEETH/SETTINGS.EXE",
    defaultBounds: { x: 720, y: 300, width: 420, height: 340 },
  },
];

const initialOpen: AppId[] = [];
const appIds = apps.map((app) => app.id);

const defaultWindowBounds = apps.reduce(
  (acc, app) => {
    acc[app.id] = app.defaultBounds;
    return acc;
  },
  {} as Record<AppId, WindowBounds>,
);

const defaultIconSlots = apps.reduce(
  (acc, app, index) => {
    acc[app.id] = index;
    return acc;
  },
  {} as Record<AppId, number>,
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

  return { x, y, width, height };
}

function getIconGridRowCount(area: DOMRect | null) {
  if (!area) {
    return appIds.length;
  }

  return Math.max(
    1,
    Math.floor((area.height - ICON_TOP_PADDING * 2) / ICON_SLOT_HEIGHT),
  );
}

function getIconPositionForIndex(index: number, area: DOMRect | null) {
  const rows = getIconGridRowCount(area);
  const column = Math.floor(index / rows);
  const row = index % rows;

  return {
    x: ICON_LEFT_PADDING + column * ICON_SLOT_WIDTH,
    y: ICON_TOP_PADDING + row * ICON_SLOT_HEIGHT,
  };
}

function getNearestIconIndex(
  pointX: number,
  pointY: number,
  area: DOMRect | null,
  maxItems: number,
) {
  if (!area) {
    return 0;
  }

  const rows = getIconGridRowCount(area);
  const column = Math.max(
    0,
    Math.round((pointX - area.left - ICON_LEFT_PADDING) / ICON_SLOT_WIDTH),
  );
  const row = Math.max(
    0,
    Math.round((pointY - area.top - ICON_TOP_PADDING) / ICON_SLOT_HEIGHT),
  );
  const index = column * rows + row;

  return Math.min(Math.max(index, 0), Math.max(0, maxItems - 1));
}

function getOrderedAppsFromSlots(iconSlots: Record<AppId, number>) {
  return [...appIds].sort((a, b) => iconSlots[a] - iconSlots[b]);
}

function swapIconSlots(
  iconSlots: Record<AppId, number>,
  draggedId: AppId,
  targetSlot: number,
) {
  const currentSlot = iconSlots[draggedId];

  if (currentSlot === targetSlot) {
    return iconSlots;
  }

  const occupant = appIds.find(
    (appId) => appId !== draggedId && iconSlots[appId] === targetSlot,
  );

  const next = { ...iconSlots, [draggedId]: targetSlot };

  if (occupant) {
    next[occupant] = currentSlot;
  }

  return next;
}

function getMaximizedBounds(area: DOMRect | null): WindowBounds | null {
  if (!area) {
    return null;
  }

  return {
    x: 0,
    y: 0,
    width: Math.max(MIN_WINDOW_WIDTH, area.width),
    height: Math.max(MIN_WINDOW_HEIGHT, area.height),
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

function isThemeId(value: unknown): value is ThemeId {
  return themeOptions.some((theme) => theme.id === value);
}

function isWallpaperId(value: unknown): value is WallpaperId {
  return wallpaperOptions.some((wallpaper) => wallpaper.id === value);
}

function parsePersistedState(raw: string): PersistedDesktopState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedDesktopState>;

    if (!parsed || !Array.isArray(parsed.openApps) || !isAppId(parsed.activeApp)) {
      return null;
    }

    const openApps = parsed.openApps.filter(isAppId);
    const minimizedApps = Array.isArray(parsed.minimizedApps)
      ? parsed.minimizedApps.filter(isAppId)
      : [];
    const maximizedApps = Array.isArray(parsed.maximizedApps)
      ? parsed.maximizedApps.filter(isAppId)
      : [];
    const nextBounds = { ...defaultWindowBounds };
    if (parsed.windowBounds && typeof parsed.windowBounds === "object") {
      for (const id of appIds) {
        const candidate = parsed.windowBounds[id];
        if (isWindowBounds(candidate)) {
          nextBounds[id] = candidate;
        }
      }
    }

    const nextIconSlots = { ...defaultIconSlots };

    if (parsed.iconSlots && typeof parsed.iconSlots === "object") {
      for (const id of appIds) {
        const candidate = parsed.iconSlots[id];
        if (typeof candidate === "number" && candidate >= 0) {
          nextIconSlots[id] = candidate;
        }
      }
    }

    if (Array.isArray((parsed as { iconOrder?: unknown }).iconOrder)) {
      const legacyOrder = (parsed as { iconOrder: unknown[] }).iconOrder.filter(isAppId);
      legacyOrder.forEach((id, index) => {
        nextIconSlots[id] = index;
      });
    }

    return {
      activeApp: parsed.activeApp,
      openApps,
      minimizedApps,
      maximizedApps,
      windowBounds: nextBounds,
      iconSlots: nextIconSlots,
      themeId: isThemeId(parsed.themeId) ? parsed.themeId : undefined,
      wallpaperId: isWallpaperId(parsed.wallpaperId)
        ? parsed.wallpaperId
        : undefined,
    };
  } catch {
    return null;
  }
}

export default function Home() {
  const desktopRef = useRef<HTMLDivElement>(null);
  const interactionRef = useRef<InteractionState | null>(null);
  const suppressIconClickRef = useRef(false);
  const [openApps, setOpenApps] = useState<AppId[]>(initialOpen);
  const [minimizedApps, setMinimizedApps] = useState<AppId[]>([]);
  const [maximizedApps, setMaximizedApps] = useState<AppId[]>([]);
  const [activeApp, setActiveApp] = useState<AppId>("about");
  const [windowBounds, setWindowBounds] =
    useState<Record<AppId, WindowBounds>>(defaultWindowBounds);
  const [iconSlots, setIconSlots] =
    useState<Record<AppId, number>>(defaultIconSlots);
  const [draggingIconId, setDraggingIconId] = useState<AppId | null>(null);
  const [dragPreviewSlot, setDragPreviewSlot] = useState<number | null>(null);
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [desktopArea, setDesktopArea] = useState<DOMRect | null>(null);
  const [themeId, setThemeId] = useState<ThemeId>("apricot");
  const [wallpaperId, setWallpaperId] = useState<WallpaperId>("grid");
  const [now, setNow] = useState<Date>(() => new Date());

  const openSet = useMemo(() => new Set(openApps), [openApps]);
  const activeTheme =
    themeOptions.find((theme) => theme.id === themeId) ?? themeOptions[0];
  const appTheme: AppThemeSurface = {
    panelClass: activeTheme.panelClass,
    bodyTextClass: activeTheme.bodyTextClass,
    mutedTextClass: activeTheme.mutedTextClass,
    labelTextClass: activeTheme.labelTextClass,
    badgeClass: activeTheme.badgeClass,
    badgeTextClass: activeTheme.badgeTextClass,
    linkClass: activeTheme.linkClass,
  };
  const activeWallpaper =
    wallpaperOptions.find((wallpaper) => wallpaper.id === wallpaperId) ??
    wallpaperOptions[0];
  const orderedApps = getOrderedAppsFromSlots(iconSlots);
  const minimizedSet = useMemo(() => new Set(minimizedApps), [minimizedApps]);
  const maximizedSet = useMemo(() => new Set(maximizedApps), [maximizedApps]);

  function focusApp(id: AppId) {
    setOpenApps((current) => {
      if (!current.includes(id)) {
        return [...current, id];
      }

      const next = current.filter((appId) => appId !== id);
      return [...next, id];
    });
    setMinimizedApps((current) => current.filter((appId) => appId !== id));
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
    setMinimizedApps((current) => current.filter((appId) => appId !== id));
    setMaximizedApps((current) => current.filter((appId) => appId !== id));
  }

  function minimizeApp(id: AppId) {
    setMinimizedApps((current) =>
      current.includes(id) ? current : [...current, id],
    );
    setActiveApp((current) => {
      if (current !== id) {
        return current;
      }

      const remainingVisible = openApps.filter(
        (appId) => appId !== id && !minimizedSet.has(appId),
      );
      return remainingVisible.at(-1) ?? "about";
    });
  }

  function toggleMaximizeApp(id: AppId) {
    setMaximizedApps((current) =>
      current.includes(id)
        ? current.filter((appId) => appId !== id)
        : [...current, id],
    );
    focusApp(id);
  }

  function updateBounds(id: AppId, nextBounds: WindowBounds) {
    setWindowBounds((current) => ({
      ...current,
      [id]: nextBounds,
    }));
  }

  function renderAppContent(id: AppId) {
    switch (id) {
      case "about":
        return <AboutApp theme={appTheme} />;
      case "projects":
        return <ProjectsApp theme={appTheme} />;
      case "toolbox":
        return <ToolboxApp theme={appTheme} />;
      case "contact":
        return <ContactApp theme={appTheme} />;
      case "settings":
        return (
          <SettingsApp
            theme={appTheme}
            selectedTheme={themeId}
            onThemeChange={(next) => {
              if (isThemeId(next)) {
                setThemeId(next);
              }
            }}
            themeOptions={themeOptions.map<ThemeOption>((theme) => ({
              id: theme.id,
              label: theme.label,
              swatchClass: theme.swatchClass,
            }))}
            selectedWallpaper={wallpaperId}
            onWallpaperChange={(next) => {
              if (isWallpaperId(next)) {
                setWallpaperId(next);
              }
            }}
            wallpaperOptions={wallpaperOptions.map<WallpaperOption>(
              (wallpaper) => ({
                id: wallpaper.id,
                label: wallpaper.label,
                previewClass: wallpaper.previewClass,
              }),
            )}
          />
        );
    }
  }

  function startDrag(event: React.PointerEvent<HTMLDivElement>, id: AppId) {
    if (event.button !== 0) {
      return;
    }
    if (maximizedSet.has(id)) {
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
    if (maximizedSet.has(id)) {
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

  function startIconDrag(event: React.PointerEvent<HTMLButtonElement>, id: AppId) {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    suppressIconClickRef.current = false;
    interactionRef.current = {
      type: "icon-drag",
      id,
      startX: event.clientX,
      startY: event.clientY,
      initialSlot: iconSlots[id],
    };
    setDraggingIconId(id);
    setDragPreviewSlot(iconSlots[id]);
    setIsInteracting(true);
  }

  function handleIconActivate(id: AppId) {
    if (suppressIconClickRef.current) {
      suppressIconClickRef.current = false;
      return;
    }

    launchApp(id);
  }

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const persisted = raw ? parsePersistedState(raw) : null;

      if (persisted) {
        setOpenApps(
          persisted.openApps.length > 0 ? persisted.openApps : initialOpen,
        );
        setMinimizedApps(persisted.minimizedApps);
        setMaximizedApps(persisted.maximizedApps);
        setActiveApp(persisted.activeApp);
        setWindowBounds(persisted.windowBounds);
        setIconSlots(persisted.iconSlots);
        if (persisted.themeId) {
          setThemeId(persisted.themeId);
        }
        if (persisted.wallpaperId) {
          setWallpaperId(persisted.wallpaperId);
        }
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
      minimizedApps,
      maximizedApps,
      windowBounds,
      iconSlots,
      themeId,
      wallpaperId,
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  }, [
    activeApp,
    hasLoadedStorage,
    iconSlots,
    maximizedApps,
    minimizedApps,
    openApps,
    themeId,
    wallpaperId,
    windowBounds,
  ]);

  useEffect(() => {
    function clampAllBounds() {
      const area = desktopRef.current?.getBoundingClientRect() ?? null;
      setDesktopArea(area);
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
      const interaction = interactionRef.current;
      if (interaction?.type === "icon-drag") {
        setIconSlots((current) =>
          swapIconSlots(
            current,
            interaction.id,
            dragPreviewSlot ?? interaction.initialSlot,
          ),
        );
      }
      interactionRef.current = null;
      setDraggingIconId(null);
      setDragPreviewSlot(null);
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

      if (interaction.type === "icon-drag") {
        if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
          suppressIconClickRef.current = true;
        }
        setDragPreviewSlot(
          getNearestIconIndex(
            event.clientX,
            event.clientY,
            area,
            appIds.length,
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
  }, [dragPreviewSlot]);

  const liveDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(now);

  const liveTime = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  }).format(now);

  return (
    <main
      className={`relative min-h-screen overflow-hidden ${activeTheme.desktopClass} ${
        isInteracting ? "select-none" : ""
      }`}
    >
      <div className={`absolute inset-0 ${activeTheme.radialClass}`} />
      <div className={`absolute inset-0 ${activeWallpaper.overlayClass}`} />

      <section className="relative z-10 flex min-h-screen flex-col">
        <div
          ref={desktopRef}
          className="relative flex-1 overflow-hidden px-4 pb-24 pt-6 sm:px-6"
        >
          <div className="relative z-10 h-full">
            {orderedApps.map((appId) => {
              const app = apps.find((entry) => entry.id === appId);
              if (!app) {
                return null;
              }
              const isOpen = openSet.has(app.id);
              let displaySlot = iconSlots[app.id];

              if (draggingIconId && dragPreviewSlot !== null) {
                const draggedCurrentSlot = iconSlots[draggingIconId];
                if (app.id === draggingIconId) {
                  displaySlot = dragPreviewSlot;
                } else if (iconSlots[app.id] === dragPreviewSlot) {
                  displaySlot = draggedCurrentSlot;
                }
              }
              const iconPosition = getIconPositionForIndex(
                displaySlot,
                desktopArea,
              );
              const isDragging = draggingIconId === app.id;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => handleIconActivate(app.id)}
                  onPointerDown={(event) => startIconDrag(event, app.id)}
                  className={`absolute w-[6.5rem] touch-none text-center transition-transform duration-100 hover:-translate-y-0.5 ${
                    isDragging ? "z-30 scale-[1.03]" : ""
                  }`}
                  style={{
                    left: iconPosition.x,
                    top: iconPosition.y,
                  }}
                >
                  <span
                    className={`${pixelFontClass} ${activeTheme.iconSurfaceClass} ${activeTheme.iconFrameClass} ${activeTheme.iconTextClass} grid h-[4.5rem] w-[4.5rem] place-items-center border-[3px] text-base`}
                  >
                    {app.icon}
                  </span>
                  <span
                    className={`${iconLabelClass} ${activeTheme.iconLabelClass} mt-[0.6rem]`}
                  >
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
              const isMinimized = minimizedSet.has(app.id);
              const bounds =
                maximizedSet.has(app.id)
                  ? (getMaximizedBounds(desktopArea) ?? windowBounds[app.id])
                  : windowBounds[app.id];

              return (
                <article
                  key={app.id}
                  className={`absolute transition-[left,top,width,height,opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isMinimized
                      ? "pointer-events-none translate-y-10 scale-95 opacity-0"
                      : "pointer-events-auto translate-y-0 scale-100 opacity-100"
                  }`}
                  style={{
                    left: bounds.x,
                    top: bounds.y,
                    width: bounds.width,
                    height: bounds.height,
                    zIndex: 20 + index,
                  }}
                  onMouseDown={() => {
                    if (!isMinimized) {
                      focusApp(app.id);
                    }
                  }}
                >
                  <div
                    className={`relative h-full border-[3px] ${activeTheme.windowFrameClass} ${
                        isActive ? "opacity-100" : "opacity-95"
                      }`}
                    >
                    <div
                      className={`flex cursor-move select-none touch-none items-center justify-between gap-4 border-b-[3px] ${activeTheme.windowTitlebarClass} px-3 py-[0.7rem]`}
                      onPointerDown={(event) => startDrag(event, app.id)}
                    >
                      <div>
                        <p
                          className={`${pixelFontClass} ${activeTheme.windowMetaTextClass} text-[9px] uppercase tracking-[0.22em]`}
                        >
                          Running
                        </p>
                        <p className={`text-lg leading-none ${activeTheme.windowTitleTextClass}`}>
                          {app.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => minimizeApp(app.id)}
                          className={`${pixelFontClass} ${activeTheme.closeButtonClass} min-h-8 min-w-8 border-2 text-[0.6rem] transition-transform duration-100 hover:-translate-y-px`}
                          aria-label={`Minimize ${app.label}`}
                        >
                          _
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleMaximizeApp(app.id)}
                          className={`${pixelFontClass} ${activeTheme.closeButtonClass} min-h-8 min-w-8 border-2 text-[0.5rem] transition-transform duration-100 hover:-translate-y-px`}
                          aria-label={`${
                            maximizedSet.has(app.id) ? "Restore" : "Maximize"
                          } ${app.label}`}
                        >
                          {maximizedSet.has(app.id) ? "o" : "[]"}
                        </button>
                        <button
                          type="button"
                          onClick={() => closeApp(app.id)}
                          className={`${pixelFontClass} ${activeTheme.closeButtonClass} min-h-8 min-w-8 border-2 text-[0.6rem] transition-transform duration-100 hover:-translate-y-px`}
                          aria-label={`Close ${app.label}`}
                        >
                          X
                        </button>
                      </div>
                    </div>

                    <div className="h-[calc(100%-54px)] overflow-auto p-4 text-[1.75rem] leading-[1.1]">
                      {renderAppContent(app.id)}
                    </div>

                    {!maximizedSet.has(app.id) ? (
                      <>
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
                          <div
                            className={`absolute bottom-1 right-1 h-2 w-2 border-b-2 border-r-2 ${activeTheme.resizeGripClass}`}
                          />
                        </div>
                      </>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <footer
          className={`relative z-20 border-t-2 px-3 py-2 ${activeTheme.taskbarClass} ${activeTheme.taskbarBorderClass} ${activeTheme.taskbarShadowClass}`}
        >
          <div className="flex flex-wrap items-center gap-2">
            {openApps.map((appId) => {
              const app = apps.find((entry) => entry.id === appId);

              if (!app) {
                return null;
              }

              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => launchApp(app.id)}
                  className={`${buttonBaseClass} ${
                    minimizedSet.has(app.id)
                      ? "bg-[#caa07a]"
                      : activeApp === app.id
                        ? "bg-[#f3d7ab]"
                        : "bg-[#d89a68]"
                  }`}
                >
                  {app.label}
                </button>
              );
            })}
            <div className={`${activeTheme.panelClass} ml-auto px-3 py-2 text-right`}>
              <p
                className={`${pixelFontClass} ${activeTheme.labelTextClass} text-[0.52rem] uppercase tracking-[0.18em]`}
              >
                {liveDate}
              </p>
              <p className={`text-lg leading-none ${activeTheme.bodyTextClass}`}>{liveTime}</p>
            </div>
          </div>
        </footer>
      </section>
    </main>
  );
}
