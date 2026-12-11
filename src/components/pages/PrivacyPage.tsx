import { Lock, Settings, ShieldCheck } from 'lucide-react';
import { translate, useT } from '../../i18n';

export interface PrivacyPageProps {
  onNavigate: (canonicalPath: string) => void;
}

export function PrivacyPage({ onNavigate }: PrivacyPageProps) {
  const { t, locale } = useT();
  const rawItems = translate(locale, 'pages.privacy.storageItems');
  const storageItems = Array.isArray(rawItems)
    ? (rawItems as string[])
    : [
        'jk_theme, jk_locale, jk_sidebar_collapsed in localStorage for UI preferences.',
        'jk_favorites and jk_recents (up to 50 recent slugs) in localStorage for quick navigation.',
        'jellykit-local-db in IndexedDB for optional multi-file LaTeX projects, recent file state, and cached local TeX Live WASM bundles.'
      ];

  return (
    <div className="px-4 sm:px-8 py-6 sm:py-8 max-w-3xl mx-auto space-y-6">
      <header className="space-y-2">
        <span className="jk-pill jk-pill-mint">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>ZERO UPLOADS · ZERO TELEMETRY</span>
        </span>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
          {t('pages.privacy.title')}
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)]">
          {t('pages.privacy.subtitle')}
        </p>
      </header>

      <section className="p-6 jk-surface space-y-3">
        <div className="flex items-center gap-2.5">
          <span
            className="w-9 h-9 rounded-xl inline-flex items-center justify-center"
            style={{ backgroundColor: 'var(--pill-mint-bg)', color: 'var(--pill-mint-ink)' }}
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
          </span>
          <h2 className="text-lg font-semibold">{t('pages.privacy.promiseTitle')}</h2>
        </div>
        <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
          {t('pages.privacy.promiseBody')}
        </p>
      </section>

      <section className="p-6 jk-surface space-y-4">
        <h2 className="text-lg font-semibold">{t('pages.privacy.storageTitle')}</h2>
        <ul className="list-disc ps-5 space-y-2 text-sm text-[var(--ink-muted)]">
          {storageItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/settings/')}
            className="px-4 py-2 text-xs g-btn-primary"
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
            <span>{t('pages.privacy.manageBtn')}</span>
          </button>

          <a
            href="mailto:wickedcroc@gmail.com"
            className="text-xs font-medium text-[var(--primary)] hover:underline"
          >
            wickedcroc@gmail.com
          </a>
        </div>
      </section>
    </div>
  );
}
