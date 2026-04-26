import { pixelFontClass } from "../apps/shared";
import type {
  AppId,
  DesktopApp,
  ResizeEdge,
  ThemeConfig,
  WindowBounds,
} from "./types";
import { getMaximizedBounds } from "./utils";

type DesktopWindowsProps = {
  activeApp: AppId;
  appsById: Record<AppId, DesktopApp>;
  desktopArea: DOMRect | null;
  maximizedSet: Set<AppId>;
  minimizedSet: Set<AppId>;
  openApps: AppId[];
  theme: ThemeConfig;
  windowBounds: Record<AppId, WindowBounds>;
  onClose: (id: AppId) => void;
  onFocus: (id: AppId) => void;
  onMinimize: (id: AppId) => void;
  onPointerResize: (
    event: React.PointerEvent<HTMLDivElement>,
    id: AppId,
    edge: ResizeEdge,
  ) => void;
  onPointerTitlebar: (event: React.PointerEvent<HTMLDivElement>, id: AppId) => void;
  onToggleMaximize: (id: AppId) => void;
  renderContent: (id: AppId) => React.ReactNode;
};

export function DesktopWindows({
  activeApp,
  appsById,
  desktopArea,
  maximizedSet,
  minimizedSet,
  openApps,
  theme,
  windowBounds,
  onClose,
  onFocus,
  onMinimize,
  onPointerResize,
  onPointerTitlebar,
  onToggleMaximize,
  renderContent,
}: DesktopWindowsProps) {
  return (
    <div className="pointer-events-none absolute inset-0">
      {openApps.map((appId, index) => {
        const app = appsById[appId];

        if (!app) {
          return null;
        }

        const isActive = activeApp === app.id;
        const isMinimized = minimizedSet.has(app.id);
        const isMaximized = maximizedSet.has(app.id);
        const bounds = isMaximized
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
                onFocus(app.id);
              }
            }}
          >
            <div
              className={`relative h-full border-[3px] ${theme.windowFrameClass} ${
                isActive ? "opacity-100" : "opacity-95"
              }`}
            >
              <div
                className={`flex cursor-move select-none touch-none items-center justify-between gap-4 border-b-[3px] ${theme.windowTitlebarClass} px-3 py-[0.7rem]`}
                onPointerDown={(event) => onPointerTitlebar(event, app.id)}
              >
                <div>
                  <p
                    className={`${pixelFontClass} ${theme.windowMetaTextClass} text-[9px] uppercase tracking-[0.22em]`}
                  >
                    Running
                  </p>
                  <p className={`text-lg leading-none ${theme.windowTitleTextClass}`}>
                    {app.title}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onMinimize(app.id)}
                    className={`${pixelFontClass} ${theme.closeButtonClass} min-h-8 min-w-8 border-2 text-[0.6rem] transition-transform duration-100 hover:-translate-y-px`}
                    aria-label={`Minimize ${app.label}`}
                  >
                    _
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleMaximize(app.id)}
                    className={`${pixelFontClass} ${theme.closeButtonClass} min-h-8 min-w-8 border-2 text-[0.5rem] transition-transform duration-100 hover:-translate-y-px`}
                    aria-label={`${isMaximized ? "Restore" : "Maximize"} ${app.label}`}
                  >
                    {isMaximized ? "o" : "[]"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onClose(app.id)}
                    className={`${pixelFontClass} ${theme.closeButtonClass} min-h-8 min-w-8 border-2 text-[0.6rem] transition-transform duration-100 hover:-translate-y-px`}
                    aria-label={`Close ${app.label}`}
                  >
                    X
                  </button>
                </div>
              </div>

              <div className="h-[calc(100%-54px)] overflow-auto p-4 text-[1.75rem] leading-[1.1]">
                {renderContent(app.id)}
              </div>

              {!isMaximized ? (
                <>
                  <div
                    className="absolute inset-y-4 right-0 w-3 cursor-e-resize touch-none"
                    onPointerDown={(event) => onPointerResize(event, app.id, "e")}
                  />
                  <div
                    className="absolute inset-x-4 bottom-0 h-3 cursor-s-resize touch-none"
                    onPointerDown={(event) => onPointerResize(event, app.id, "s")}
                  />
                  <div
                    className="absolute bottom-0 right-0 h-5 w-5 cursor-se-resize touch-none"
                    onPointerDown={(event) => onPointerResize(event, app.id, "se")}
                  >
                    <div
                      className={`absolute bottom-1 right-1 h-2 w-2 border-b-2 border-r-2 ${theme.resizeGripClass}`}
                    />
                  </div>
                </>
              ) : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}
