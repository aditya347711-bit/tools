import { useT } from '../../i18n';

export interface FooterProps {
  onNavigate: (canonicalPath: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { t } = useT();

  return (
    <footer
      className="mt-auto px-4 sm:px-8 py-5 bg-[var(--bg-subtle)] text-xs text-[var(--ink-muted)] pb-24 lg:pb-5"
      style={{ borderBlockStart: 'var(--border)' }}
    >
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-semibold text-[var(--ink)]">{t('footer.attribution')}</span>
          <a
            href="https://x.com/arorabuilds"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[var(--primary)] hover:underline"
          >
            {t('footer.handle')}
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="mailto:wickedcroc@gmail.com"
            className="font-medium hover:text-[var(--ink)] hover:underline"
          >
            {t('footer.email')}
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-medium">
          <span className="hidden md:inline text-[var(--ink-subtle)]">{t('footer.tagline')}</span>
          <button
            type="button"
            onClick={() => onNavigate('/career/')}
            className="hover:text-[var(--ink)] hover:underline cursor-pointer"
          >
            {t('nav.career')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/privacy/')}
            className="hover:text-[var(--ink)] hover:underline cursor-pointer"
          >
            {t('nav.privacy')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/contact/')}
            className="hover:text-[var(--ink)] hover:underline cursor-pointer"
          >
            {t('nav.contact')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/settings/')}
            className="hover:text-[var(--ink)] hover:underline cursor-pointer"
          >
            {t('nav.settings')}
          </button>
        </div>
      </div>
    </footer>
  );
}
