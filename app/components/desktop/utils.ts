import {
  appIds,
  defaultIconSlots,
  defaultWindowBounds,
  ICON_LEFT_PADDING,
  ICON_SLOT_HEIGHT,
  ICON_SLOT_WIDTH,
  ICON_TOP_PADDING,
  MIN_WINDOW_HEIGHT,
  MIN_WINDOW_WIDTH,
  themeOptions,
  wallpaperOptions,
} from "./config";
import type {
  AppId,
  PersistedDesktopState,
  ThemeId,
  WallpaperId,
  WindowBounds,
} from "./types";

export function clampWindowBounds(bounds: WindowBounds, area: DOMRect | null): WindowBounds {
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

export function getIconGridRowCount(area: DOMRect | null) {
  if (!area) {
    return appIds.length;
  }

  return Math.max(
    1,
    Math.floor((area.height - ICON_TOP_PADDING * 2) / ICON_SLOT_HEIGHT),
  );
}

export function getIconPositionForIndex(index: number, area: DOMRect | null) {
  const rows = getIconGridRowCount(area);
  const column = Math.floor(index / rows);
  const row = index % rows;

  return {
    x: ICON_LEFT_PADDING + column * ICON_SLOT_WIDTH,
    y: ICON_TOP_PADDING + row * ICON_SLOT_HEIGHT,
  };
}

export function getNearestIconIndex(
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

export function getOrderedAppsFromSlots(iconSlots: Record<AppId, number>) {
  return [...appIds].sort((a, b) => iconSlots[a] - iconSlots[b]);
}

export function swapIconSlots(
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

export function createIconSlotsFromOrder(order: AppId[]) {
  return order.reduce(
    (acc, id, index) => {
      acc[id] = index;
      return acc;
    },
    {} as Record<AppId, number>,
  );
}

export function getMaximizedBounds(area: DOMRect | null): WindowBounds | null {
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

export function isAppId(value: unknown): value is AppId {
  return typeof value === "string" && appIds.includes(value as AppId);
}

export function isWindowBounds(value: unknown): value is WindowBounds {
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

export function isThemeId(value: unknown): value is ThemeId {
  return themeOptions.some((theme) => theme.id === value);
}

export function isWallpaperId(value: unknown): value is WallpaperId {
  return wallpaperOptions.some((wallpaper) => wallpaper.id === value);
}

export function parsePersistedState(raw: string): PersistedDesktopState | null {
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
