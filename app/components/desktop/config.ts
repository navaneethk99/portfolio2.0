import { pixelFontClass } from "../apps/shared";
import type {
  AppId,
  DesktopApp,
  ThemeConfig,
  WallpaperConfig,
  WindowBounds,
} from "./types";

export const STORAGE_KEY = "navaneeth-os-layout-v2";
export const MIN_WINDOW_WIDTH = 320;
export const MIN_WINDOW_HEIGHT = 220;
export const ICON_SLOT_WIDTH = 112;
export const ICON_SLOT_HEIGHT = 116;
export const ICON_LEFT_PADDING = 12;
export const ICON_TOP_PADDING = 12;

export const iconLabelClass = `${pixelFontClass} inline-block bg-[rgba(255,241,217,0.88)] px-[0.45rem] py-1 text-[0.52rem] leading-[1.4] uppercase text-[#6a381a]`;
export const buttonBaseClass = `${pixelFontClass} border-2 border-[#f9e5c8] px-[0.9rem] py-2 text-[0.55rem] uppercase text-[#65391f] shadow-[inset_-2px_-2px_0_#9c5d36,inset_2px_2px_0_#ffeacc] transition-transform duration-100 hover:-translate-y-px`;

export const themeOptions: ThemeConfig[] = [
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

export const wallpaperOptions: WallpaperConfig[] = [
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

export const apps: DesktopApp[] = [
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

export const initialOpen: AppId[] = [];
export const appIds = apps.map((app) => app.id);

export const defaultWindowBounds = apps.reduce(
  (acc, app) => {
    acc[app.id] = app.defaultBounds;
    return acc;
  },
  {} as Record<AppId, WindowBounds>,
);

export const defaultIconSlots = apps.reduce(
  (acc, app, index) => {
    acc[app.id] = index;
    return acc;
  },
  {} as Record<AppId, number>,
);
