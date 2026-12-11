import { Home, Search } from 'lucide-react';
import { useT } from '../../i18n';

export interface NotFoundPageProps {
  missingPath?: string;
  onNavigate: (canonicalPath: string) => void;
  onOpenSearch: () => void;
}

export function NotFoundPage({
  missingPath,
  onNavigate,
  onOpenSearch
}: NotFoundPageProps) {
  const { t } = useT();

  return (
    <div className="px-4 sm:px-8 py-12 max-w-xl mx-auto">
      <div className="p-7 sm:p-8 jk-surface-lg space-y-4 text-center">
        <span className="jk-pill jk-pill-yellow">404</span>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
          {t('pages.notFound.title')}
        </h1>
        <p className="text-sm text-[var(--ink-muted)]">{t('pages.notFound.desc')}</p>
        {missingPath && (
          <div className="font-mono-jk text-xs px-3.5 py-2 bg-[var(--bg-subtle)] rounded-xl border border-[var(--border-color)] inline-block">
            {missingPath}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="px-5 py-2.5 text-sm g-btn-primary"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>{t('pages.notFound.backHome')}</span>
          </button>
          <button
            type="button"
            onClick={onOpenSearch}
            className="px-5 py-2.5 text-sm g-btn-outlined"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>{t('pages.notFound.openSearch')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
