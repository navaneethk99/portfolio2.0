"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { type AppThemeSurface } from "./components/apps/shared";
import { DesktopContextMenu } from "./components/desktop/DesktopContextMenu";
import { DesktopIcons } from "./components/desktop/DesktopIcons";
import { DesktopWindows } from "./components/desktop/DesktopWindows";
import { Taskbar } from "./components/desktop/Taskbar";
import {
  apps,
  appIds,
  defaultIconSlots,
  defaultWindowBounds,
  initialOpen,
  STORAGE_KEY,
  themeOptions,
  wallpaperOptions,
} from "./components/desktop/config";
import { renderAppContent } from "./components/desktop/renderAppContent";
import type {
  AppId,
  ContextMenuState,
  InteractionState,
  PersistedDesktopState,
  ResizeEdge,
  ThemeId,
  WallpaperId,
  WindowBounds,
} from "./components/desktop/types";
import {
  clampWindowBounds,
  createIconSlotsFromOrder,
  getNearestIconIndex,
  getOrderedAppsFromSlots,
  parsePersistedState,
  swapIconSlots,
} from "./components/desktop/utils";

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
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [themeId, setThemeId] = useState<ThemeId>("apricot");
  const [wallpaperId, setWallpaperId] = useState<WallpaperId>("grid");
  const [now, setNow] = useState<Date | null>(null);

  const appsById = useMemo(
    () =>
      apps.reduce(
        (acc, app) => {
          acc[app.id] = app;
          return acc;
        },
        {} as Record<AppId, (typeof apps)[number]>,
      ),
    [],
  );
  const openSet = useMemo(() => new Set(openApps), [openApps]);
  const minimizedSet = useMemo(() => new Set(minimizedApps), [minimizedApps]);
  const maximizedSet = useMemo(() => new Set(maximizedApps), [maximizedApps]);
  const activeTheme =
    themeOptions.find((theme) => theme.id === themeId) ?? themeOptions[0];
  const activeWallpaper =
    wallpaperOptions.find((wallpaper) => wallpaper.id === wallpaperId) ??
    wallpaperOptions[0];
  const orderedApps = getOrderedAppsFromSlots(iconSlots);

  const appTheme: AppThemeSurface = {
    panelClass: activeTheme.panelClass,
    bodyTextClass: activeTheme.bodyTextClass,
    mutedTextClass: activeTheme.mutedTextClass,
    labelTextClass: activeTheme.labelTextClass,
    badgeClass: activeTheme.badgeClass,
    badgeTextClass: activeTheme.badgeTextClass,
    linkClass: activeTheme.linkClass,
  };

  function closeContextMenu() {
    setContextMenu(null);
  }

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

  function sortIconsByLabel() {
    const sorted = [...apps]
      .sort((a, b) => a.label.localeCompare(b.label))
      .map((app) => app.id);
    setIconSlots(createIconSlotsFromOrder(sorted));
  }

  function sortIconsByDefault() {
    setIconSlots(defaultIconSlots);
  }

  function handleDesktopContextMenu(event: React.MouseEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    const area = desktopRef.current?.getBoundingClientRect();
    const menuWidth = 208;
    const menuHeight = 224;

    setContextMenu({
      x: area
        ? Math.min(
            Math.max(event.clientX - area.left, 0),
            Math.max(0, area.width - menuWidth),
          )
        : event.clientX,
      y: area
        ? Math.min(
            Math.max(event.clientY - area.top, 0),
            Math.max(0, area.height - menuHeight),
          )
        : event.clientY,
    });
  }

  function handleContextMenuAction(
    action: "settings" | "sort-name" | "sort-default" | "refresh",
  ) {
    switch (action) {
      case "settings":
        launchApp("settings");
        break;
      case "sort-name":
        sortIconsByLabel();
        break;
      case "sort-default":
        sortIconsByDefault();
        break;
      case "refresh":
        window.location.reload();
        return;
    }

    closeContextMenu();
  }

  function startWindowDrag(
    event: React.PointerEvent<HTMLDivElement>,
    id: AppId,
  ) {
    if (event.button !== 0 || maximizedSet.has(id)) {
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
    if (event.button !== 0 || maximizedSet.has(id)) {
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

  function startIconDrag(
    event: React.PointerEvent<HTMLButtonElement>,
    id: AppId,
  ) {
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
    const initialTick = window.setTimeout(() => {
      setNow(new Date());
    }, 0);
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => {
      window.clearTimeout(initialTick);
      window.clearInterval(interval);
    };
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

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", endInteraction);
    window.addEventListener("pointercancel", endInteraction);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", endInteraction);
      window.removeEventListener("pointercancel", endInteraction);
      endInteraction();
    };
  }, [dragPreviewSlot]);

  useEffect(() => {
    function handleGlobalDismiss() {
      closeContextMenu();
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeContextMenu();
      }
    }

    window.addEventListener("pointerdown", handleGlobalDismiss);
    window.addEventListener("resize", handleGlobalDismiss);
    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("pointerdown", handleGlobalDismiss);
      window.removeEventListener("resize", handleGlobalDismiss);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const liveDate = now
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(now)
    : "-- --- ----";

  const liveTime = now
    ? new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
      }).format(now)
    : "--:--:--";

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
          onContextMenu={handleDesktopContextMenu}
        >
          <DesktopIcons
            appsById={appsById}
            desktopArea={desktopArea}
            draggingIconId={draggingIconId}
            dragPreviewSlot={dragPreviewSlot}
            iconSlots={iconSlots}
            onActivate={handleIconActivate}
            onPointerDown={startIconDrag}
            openSet={openSet}
            orderedApps={orderedApps}
            theme={activeTheme}
          />

          <DesktopWindows
            activeApp={activeApp}
            appsById={appsById}
            desktopArea={desktopArea}
            maximizedSet={maximizedSet}
            minimizedSet={minimizedSet}
            onClose={closeApp}
            onFocus={focusApp}
            onMinimize={minimizeApp}
            onPointerResize={startResize}
            onPointerTitlebar={startWindowDrag}
            onToggleMaximize={toggleMaximizeApp}
            openApps={openApps}
            renderContent={(id) =>
              renderAppContent({
                id,
                theme: appTheme,
                themeId,
                wallpaperId,
                setThemeId,
                setWallpaperId,
              })
            }
            theme={activeTheme}
            windowBounds={windowBounds}
          />

          <DesktopContextMenu
            menu={contextMenu}
            onAction={handleContextMenuAction}
          />
        </div>

        <Taskbar
          activeApp={activeApp}
          appsById={appsById}
          liveDate={liveDate}
          liveTime={liveTime}
          minimizedSet={minimizedSet}
          onLaunch={launchApp}
          openApps={openApps}
          theme={activeTheme}
        />
      </section>
    </main>
  );
}
