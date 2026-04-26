import { pixelFontClass } from "../apps/shared";
import type { ContextMenuState } from "./types";

type DesktopContextMenuProps = {
  menu: ContextMenuState | null;
  onAction: (action: "settings" | "sort-name" | "sort-default" | "refresh") => void;
};

export function DesktopContextMenu({
  menu,
  onAction,
}: DesktopContextMenuProps) {
  if (!menu) {
    return null;
  }

  return (
    <div
      className="absolute z-50 w-52 border-2 border-[#f6e2c1] bg-[#f3d6ab] p-1 shadow-[4px_4px_0_rgba(78,43,18,0.28)]"
      style={{
        left: menu.x,
        top: menu.y,
      }}
      onPointerDown={(event) => event.stopPropagation()}
      onContextMenu={(event) => event.preventDefault()}
    >
      <button
        type="button"
        onClick={() => onAction("settings")}
        className="flex w-full items-center justify-between px-3 py-2 text-left text-lg text-[#5f3e25] transition-colors hover:bg-[#e7b97f]"
      >
        <span>Settings</span>
        <span className={`${pixelFontClass} text-[0.55rem]`}>CTRL</span>
      </button>
      <div className="my-1 border-t border-[#cc9a68]" />
      <div className="px-3 py-2 text-sm uppercase tracking-[0.14em] text-[#8a5b34]">
        Sort By
      </div>
      <button
        type="button"
        onClick={() => onAction("sort-name")}
        className="block w-full px-3 py-2 text-left text-lg text-[#5f3e25] transition-colors hover:bg-[#e7b97f]"
      >
        Name
      </button>
      <button
        type="button"
        onClick={() => onAction("sort-default")}
        className="block w-full px-3 py-2 text-left text-lg text-[#5f3e25] transition-colors hover:bg-[#e7b97f]"
      >
        Original Order
      </button>
      <div className="my-1 border-t border-[#cc9a68]" />
      <button
        type="button"
        disabled
        className="block w-full cursor-not-allowed px-3 py-2 text-left text-lg text-[#a07d57] opacity-75"
      >
        New Folder
      </button>
      <button
        type="button"
        onClick={() => onAction("refresh")}
        className="block w-full px-3 py-2 text-left text-lg text-[#5f3e25] transition-colors hover:bg-[#e7b97f]"
      >
        Refresh
      </button>
    </div>
  );
}
