import { ArrowRight, Clock, Trash2 } from 'lucide-react';
import { useT } from '../../i18n';
import { clearRecents, useRecents } from '../../state/favorites-recents';
import { getCategoryMeta, getToolBySlug } from '../../tools/registry';
import { CategoryIcon } from '../layout/Icons';

export interface RecentPageProps {
  onNavigate: (canonicalPath: string) => void;
}

export function RecentPage({ onNavigate }: RecentPageProps) {
  const { t, toolMeta } = useT();
  const recents = useRecents();

  return (
    <div className="px-4 sm:px-8 py-6 sm:py-8 max-w-5xl mx-auto space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            {t('pages.recent.title')}
          </h1>
          <p className="text-sm text-[var(--ink-muted)] mt-1">{t('pages.recent.subtitle')}</p>
        </div>

        {recents.length > 0 && (
          <button
            type="button"
            onClick={() => clearRecents()}
            className="px-4 py-2 text-xs g-btn-outlined"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('pages.recent.clearBtn')}</span>
          </button>
        )}
      </header>

      {recents.length === 0 ? (
        <div className="p-10 text-center jk-surface space-y-2.5">
          <Clock className="w-8 h-8 mx-auto text-[var(--ink-subtle)]" aria-hidden="true" />
          <h2 className="text-base font-semibold">{t('pages.recent.emptyTitle')}</h2>
          <p className="text-sm text-[var(--ink-muted)] max-w-md mx-auto">
            {t('pages.recent.emptyDesc')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recents.map((entry) => {
            const tool = getToolBySlug(entry.slug);
            const meta = toolMeta(entry.slug);
            const cat = getCategoryMeta(tool?.category ?? 'utilities');
            return (
              <button
                key={entry.slug}
                type="button"
                onClick={() => onNavigate(`/tools/${entry.slug}/`)}
                className="p-5 text-start bg-[var(--surface)] jk-tactile rounded-2xl cursor-pointer space-y-3 group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="w-9 h-9 inline-flex items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: cat.accentVar,
                      color: '#1f1f1f'
                    }}
                  >
                    <CategoryIcon category={cat.id} className="w-4 h-4" />
                  </span>
                  <ArrowRight className="w-4 h-4 text-[var(--ink-muted)] group-hover:text-[var(--primary)] transition-colors" aria-hidden="true" />
                </div>
                <div className="font-semibold text-sm group-hover:text-[var(--primary)] transition-colors">
                  {meta.name}
                </div>
                <div className="font-mono-jk text-[11px] text-[var(--ink-subtle)]">
                  {new Date(entry.ts).toLocaleString()}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
