import { Code2, Mail } from 'lucide-react';
import { useT } from '../../i18n';
import { XLogoIcon } from '../layout/Icons';

export function ContactPage() {
  const { t } = useT();

  return (
    <div className="px-4 sm:px-8 py-6 sm:py-8 max-w-4xl mx-auto space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
          {t('pages.contact.title')}
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)]">
          {t('pages.contact.subtitle')}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <a
          href="mailto:wickedcroc@gmail.com"
          className="p-6 bg-[var(--surface)] jk-tactile rounded-2xl space-y-3 group"
        >
          <span
            className="w-11 h-11 rounded-2xl inline-flex items-center justify-center"
            style={{
              backgroundColor: 'var(--accent-blue)',
              color: '#1967d2'
            }}
          >
            <Mail className="w-5 h-5" aria-hidden="true" />
          </span>
          <h2 className="text-base font-semibold group-hover:text-[var(--primary)] transition-colors">
            {t('pages.contact.emailTitle')}
          </h2>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            {t('pages.contact.emailDesc')}
          </p>
          <div className="text-xs font-medium text-[var(--primary)]">wickedcroc@gmail.com</div>
        </a>

        <a
          href="https://x.com/arorabuilds"
          target="_blank"
          rel="noopener noreferrer"
          className="p-6 bg-[var(--surface)] jk-tactile rounded-2xl space-y-3 group"
        >
          <span
            className="w-11 h-11 rounded-2xl inline-flex items-center justify-center"
            style={{
              backgroundColor: 'var(--accent-sky)',
              color: '#0277bd'
            }}
          >
            <XLogoIcon className="w-5 h-5" />
          </span>
          <h2 className="text-base font-semibold group-hover:text-[var(--primary)] transition-colors">
            {t('pages.contact.xTitle')}
          </h2>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            {t('pages.contact.xDesc')}
          </p>
          <div className="text-xs font-medium text-[var(--primary)]">@arorabuilds</div>
        </a>

        <a
          href="https://github.com/jellykitsite/jellykitsite.github.io"
          target="_blank"
          rel="noopener noreferrer"
          className="p-6 bg-[var(--surface)] jk-tactile rounded-2xl space-y-3 group"
        >
          <span
            className="w-11 h-11 rounded-2xl inline-flex items-center justify-center"
            style={{
              backgroundColor: 'var(--accent-mint)',
              color: '#137333'
            }}
          >
            <Code2 className="w-5 h-5" aria-hidden="true" />
          </span>
          <h2 className="text-base font-semibold group-hover:text-[var(--primary)] transition-colors">
            {t('pages.contact.githubTitle')}
          </h2>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            {t('pages.contact.githubDesc')}
          </p>
          <div className="text-xs font-medium text-[var(--primary)] truncate">
            jellykitsite/jellykitsite.github.io
          </div>
        </a>
      </div>
    </div>
  );
}
