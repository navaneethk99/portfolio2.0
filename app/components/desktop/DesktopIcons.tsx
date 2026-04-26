import { pixelFontClass } from "../apps/shared";
import { apps, iconLabelClass } from "./config";
import type { AppId, DesktopApp, ThemeConfig } from "./types";
import { getIconPositionForIndex } from "./utils";

type DesktopIconsProps = {
  desktopArea: DOMRect | null;
  draggingIconId: AppId | null;
  dragPreviewSlot: number | null;
  iconSlots: Record<AppId, number>;
  openSet: Set<AppId>;
  orderedApps: AppId[];
  theme: ThemeConfig;
  onActivate: (id: AppId) => void;
  onPointerDown: (event: React.PointerEvent<HTMLButtonElement>, id: AppId) => void;
  appsById: Record<AppId, DesktopApp>;
};

export function DesktopIcons({
  desktopArea,
  draggingIconId,
  dragPreviewSlot,
  iconSlots,
  openSet,
  orderedApps,
  theme,
  onActivate,
  onPointerDown,
  appsById,
}: DesktopIconsProps) {
  return (
    <div className="relative z-10 h-full">
      {orderedApps.map((appId) => {
        const app = appsById[appId] ?? apps.find((entry) => entry.id === appId);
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

        const iconPosition = getIconPositionForIndex(displaySlot, desktopArea);
        const isDragging = draggingIconId === app.id;

        return (
          <button
            key={app.id}
            type="button"
            onClick={() => onActivate(app.id)}
            onPointerDown={(event) => onPointerDown(event, app.id)}
            className={`absolute w-[6.5rem] touch-none text-center transition-transform duration-100 hover:-translate-y-0.5 ${
              isDragging ? "z-30 scale-[1.03]" : ""
            }`}
            style={{
              left: iconPosition.x,
              top: iconPosition.y,
            }}
          >
            <span
              className={`${pixelFontClass} ${theme.iconSurfaceClass} ${theme.iconFrameClass} ${theme.iconTextClass} grid h-[4.5rem] w-[4.5rem] place-items-center border-[3px] text-base`}
            >
              {app.icon}
            </span>
            <span
              className={`${iconLabelClass} ${theme.iconLabelClass} mt-[0.6rem]`}
            >
              {app.label}
              {isOpen ? " *" : ""}
            </span>
          </button>
        );
      })}
    </div>
  );
}
