import type { AppThemeSurface } from "../apps/shared";

export type AppId = "about" | "projects" | "toolbox" | "contact" | "settings";
export type ResizeEdge = "e" | "s" | "se";
export type ThemeId = "apricot" | "sage" | "nightfall";
export type WallpaperId = "grid" | "sunset" | "tiles";

export type WindowBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type DesktopApp = {
  id: AppId;
  label: string;
  icon: string;
  accent: string;
  title: string;
  defaultBounds: WindowBounds;
};

export type InteractionState =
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

export type PersistedDesktopState = {
  activeApp: AppId;
  openApps: AppId[];
  minimizedApps: AppId[];
  maximizedApps: AppId[];
  windowBounds: Record<AppId, WindowBounds>;
  iconSlots: Record<AppId, number>;
  themeId?: ThemeId;
  wallpaperId?: WallpaperId;
};

export type ThemeConfig = AppThemeSurface & {
  id: ThemeId;
  label: string;
  desktopClass: string;
  radialClass: string;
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

export type WallpaperConfig = {
  id: WallpaperId;
  label: string;
  overlayClass: string;
  previewClass: string;
};

export type ContextMenuState = {
  x: number;
  y: number;
};
