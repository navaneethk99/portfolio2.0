import { pixelFontClass, type AppThemeSurface } from "./shared";

const projects = [
  {
    name: "Pixel Portfolio OS",
    summary: "Desktop-style personal site with app windows and a taskbar.",
  },
  {
    name: "Interactive Campaign Pages",
    summary: "Launch pages with motion-heavy storytelling and character.",
  },
  {
    name: "Product UI Systems",
    summary: "Reusable component patterns built for fast iteration.",
  },
];

type ProjectsAppProps = {
  theme: AppThemeSurface;
};

export function ProjectsApp({ theme }: ProjectsAppProps) {
  return (
    <div className="space-y-3">
      {projects.map((project) => (
        <div
          key={project.name}
          className={`${theme.panelClass} flex items-start justify-between gap-3 p-3`}
        >
          <div>
            <p className={`text-lg ${theme.bodyTextClass}`}>{project.name}</p>
            <p className={`text-base leading-5 ${theme.mutedTextClass}`}>
              {project.summary}
            </p>
          </div>
          <span
            className={`${pixelFontClass} ${theme.badgeClass} ${theme.badgeTextClass} px-2 py-[0.2rem] text-[0.55rem]`}
          >
            OPEN
          </span>
        </div>
      ))}
    </div>
  );
}
