import { AboutApp } from "../apps/AboutApp";
import { ContactApp } from "../apps/ContactApp";
import { ProjectsApp } from "../apps/ProjectsApp";
import {
  SettingsApp,
  type ThemeOption,
  type WallpaperOption,
} from "../apps/SettingsApp";
import { ToolboxApp } from "../apps/ToolboxApp";
import type { AppThemeSurface } from "../apps/shared";
import { themeOptions, wallpaperOptions } from "./config";
import type { AppId, ThemeId, WallpaperId } from "./types";
import { isThemeId, isWallpaperId } from "./utils";

type RenderAppContentProps = {
  id: AppId;
  theme: AppThemeSurface;
  themeId: ThemeId;
  wallpaperId: WallpaperId;
  setThemeId: (value: ThemeId) => void;
  setWallpaperId: (value: WallpaperId) => void;
};

export function renderAppContent({
  id,
  theme,
  themeId,
  wallpaperId,
  setThemeId,
  setWallpaperId,
}: RenderAppContentProps) {
  switch (id) {
    case "about":
      return <AboutApp theme={theme} />;
    case "projects":
      return <ProjectsApp theme={theme} />;
    case "toolbox":
      return <ToolboxApp theme={theme} />;
    case "contact":
      return <ContactApp theme={theme} />;
    case "settings":
      return (
        <SettingsApp
          theme={theme}
          selectedTheme={themeId}
          onThemeChange={(next) => {
            if (isThemeId(next)) {
              setThemeId(next);
            }
          }}
          themeOptions={themeOptions.map<ThemeOption>((entry) => ({
            id: entry.id,
            label: entry.label,
            swatchClass: entry.swatchClass,
          }))}
          selectedWallpaper={wallpaperId}
          onWallpaperChange={(next) => {
            if (isWallpaperId(next)) {
              setWallpaperId(next);
            }
          }}
          wallpaperOptions={wallpaperOptions.map<WallpaperOption>((entry) => ({
            id: entry.id,
            label: entry.label,
            previewClass: entry.previewClass,
          }))}
        />
      );
  }
}
