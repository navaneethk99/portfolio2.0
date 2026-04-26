import { buttonBaseClass } from "./config";
import { pixelFontClass } from "../apps/shared";
import type { AppId, DesktopApp, ThemeConfig } from "./types";

type TaskbarProps = {
  activeApp: AppId;
  appsById: Record<AppId, DesktopApp>;
  liveDate: string;
  liveTime: string;
  minimizedSet: Set<AppId>;
  openApps: AppId[];
  onLaunch: (id: AppId) => void;
  theme: ThemeConfig;
};

export function Taskbar({
  activeApp,
  appsById,
  liveDate,
  liveTime,
  minimizedSet,
  openApps,
  onLaunch,
  theme,
}: TaskbarProps) {
  return (
    <footer
      className={`relative z-20 border-t-2 px-3 py-2 ${theme.taskbarClass} ${theme.taskbarBorderClass} ${theme.taskbarShadowClass}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        {openApps.map((appId) => {
          const app = appsById[appId];

          if (!app) {
            return null;
          }

          return (
            <button
              key={app.id}
              type="button"
              onClick={() => onLaunch(app.id)}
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
        <div className={`${theme.panelClass} ml-auto px-3 py-2 text-right`}>
          <p
            className={`${pixelFontClass} ${theme.labelTextClass} text-[0.52rem] uppercase tracking-[0.18em]`}
          >
            {liveDate}
          </p>
          <p className={`text-lg leading-none ${theme.bodyTextClass}`}>{liveTime}</p>
        </div>
      </div>
    </footer>
  );
}
