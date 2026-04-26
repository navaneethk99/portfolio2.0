import type { AppThemeSurface } from "./shared";

const skills = [
  "Next.js",
  "React",
  "TypeScript",
  "Design systems",
  "Motion design",
  "Creative frontend",
];

type ToolboxAppProps = {
  theme: AppThemeSurface;
};

export function ToolboxApp({ theme }: ToolboxAppProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {skills.map((item) => (
        <div key={item} className={`${theme.panelClass} ${theme.bodyTextClass} p-3 text-lg`}>
          {item}
        </div>
      ))}
    </div>
  );
}
