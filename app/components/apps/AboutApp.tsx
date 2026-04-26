import type { AppThemeSurface } from "./shared";

type AboutAppProps = {
  theme: AppThemeSurface;
};

export function AboutApp({ theme }: AboutAppProps) {
  return (
    <div className={`space-y-4 ${theme.bodyTextClass}`}>
      <p>
        I build interfaces that feel tactile, story-driven, and a little
        strange in the best way.
      </p>
      <p>
        This portfolio is designed like a nostalgic operating system: each
        window is a different part of my work, process, and personality.
      </p>
      <div className={`grid gap-2 sm:grid-cols-2 ${theme.mutedTextClass}`}>
        <div className={`${theme.panelClass} p-3`}>
          <p className={`text-[10px] uppercase tracking-[0.2em] ${theme.labelTextClass}`}>
            Focus
          </p>
          <p className="mt-2 text-xl">Frontend systems</p>
        </div>
        <div className={`${theme.panelClass} p-3`}>
          <p className={`text-[10px] uppercase tracking-[0.2em] ${theme.labelTextClass}`}>
            Vibe
          </p>
          <p className="mt-2 text-xl">Warm, playful, intentional</p>
        </div>
      </div>
    </div>
  );
}
