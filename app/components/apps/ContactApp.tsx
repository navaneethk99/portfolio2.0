import type { AppThemeSurface } from "./shared";

type ContactAppProps = {
  theme: AppThemeSurface;
};

export function ContactApp({ theme }: ContactAppProps) {
  return (
    <div className={`space-y-4 ${theme.bodyTextClass}`}>
      <p>
        If you want a website that feels less like a template and more like a
        world, let&apos;s talk.
      </p>
      <div className="space-y-2">
        <a
          className={`${theme.linkClass} block border-b-2 border-dotted transition-colors`}
          href="mailto:hello@yourdomain.com"
        >
          hello@yourdomain.com
        </a>
        <a
          className={`${theme.linkClass} block border-b-2 border-dotted transition-colors`}
          href="https://github.com"
        >
          github.com/navaneeth
        </a>
        <a
          className={`${theme.linkClass} block border-b-2 border-dotted transition-colors`}
          href="https://linkedin.com"
        >
          linkedin.com/in/navaneeth
        </a>
      </div>
    </div>
  );
}
