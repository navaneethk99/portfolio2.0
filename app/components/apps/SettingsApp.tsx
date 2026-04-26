import { pixelFontClass, type AppThemeSurface } from "./shared";

export type ThemeOption = {
  id: string;
  label: string;
  swatchClass: string;
};

export type WallpaperOption = {
  id: string;
  label: string;
  previewClass: string;
};

type SettingsAppProps = {
  theme: AppThemeSurface;
  selectedTheme: string;
  onThemeChange: (id: string) => void;
  themeOptions: ThemeOption[];
  selectedWallpaper: string;
  onWallpaperChange: (id: string) => void;
  wallpaperOptions: WallpaperOption[];
};

export function SettingsApp({
  theme,
  selectedTheme,
  onThemeChange,
  themeOptions,
  selectedWallpaper,
  onWallpaperChange,
  wallpaperOptions,
}: SettingsAppProps) {
  return (
    <div className="space-y-4">
      <div className={`${theme.panelClass} p-3`}>
        <p className={`${pixelFontClass} ${theme.labelTextClass} text-[0.58rem] uppercase`}>
          Theme
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {themeOptions.map((theme) => {
            const active = selectedTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onThemeChange(theme.id)}
                className={`border-2 p-2 text-left transition-transform hover:-translate-y-px ${
                  active
                    ? "border-[#8b4f2d] bg-[#fff3dc]"
                    : "border-[#efcfaa] bg-[#f5dfbf]"
                }`}
              >
                <div className={`h-10 w-full border ${theme.swatchClass}`} />
                <p className="mt-2 text-lg text-[#5b341c]">{theme.label}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className={`${theme.panelClass} p-3`}>
        <p className={`${pixelFontClass} ${theme.labelTextClass} text-[0.58rem] uppercase`}>
          Wallpaper
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {wallpaperOptions.map((wallpaper) => {
            const active = selectedWallpaper === wallpaper.id;
            return (
              <button
                key={wallpaper.id}
                type="button"
                onClick={() => onWallpaperChange(wallpaper.id)}
                className={`border-2 p-2 text-left transition-transform hover:-translate-y-px ${
                  active
                    ? "border-[#8b4f2d] bg-[#fff3dc]"
                    : "border-[#efcfaa] bg-[#f5dfbf]"
                }`}
              >
                <div
                  className={`h-12 w-full border border-[#f6e4c8] ${wallpaper.previewClass}`}
                />
                <p className="mt-2 text-lg text-[#5b341c]">{wallpaper.label}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
