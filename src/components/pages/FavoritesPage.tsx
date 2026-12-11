import { ArrowRight, Star, Trash2 } from 'lucide-react';
import { useT } from '../../i18n';
import { clearFavorites, toggleFavorite, useFavorites } from '../../state/favorites-recents';
import { getCategoryMeta, getToolBySlug } from '../../tools/registry';
import { CategoryIcon } from '../layout/Icons';

export interface FavoritesPageProps {
  onNavigate: (canonicalPath: string) => void;
}

export function FavoritesPage({ onNavigate }: FavoritesPageProps) {
  const { t, toolMeta } = useT();
  const favorites = useFavorites();

  return (
    <div className="px-4 sm:px-8 py-6 sm:py-8 max-w-5xl mx-auto space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            {t('pages.favorites.title')}
          </h1>
          <p className="text-sm text-[var(--ink-muted)] mt-1">{t('pages.favorites.subtitle')}</p>
        </div>

        {favorites.length > 0 && (
          <button
            type="button"
            onClick={() => clearFavorites()}
            className="px-4 py-2 text-xs g-btn-outlined"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('pages.favorites.clearBtn')}</span>
          </button>
        )}
      </header>

      {favorites.length === 0 ? (
        <div className="p-10 text-center jk-surface space-y-2.5">
          <Star className="w-8 h-8 mx-auto text-[var(--ink-subtle)]" aria-hidden="true" />
          <h2 className="text-base font-semibold">{t('pages.favorites.emptyTitle')}</h2>
          <p className="text-sm text-[var(--ink-muted)] max-w-md mx-auto">
            {t('pages.favorites.emptyDesc')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {favorites.map((slug) => {
            const tool = getToolBySlug(slug);
            const meta = toolMeta(slug);
            const cat = getCategoryMeta(tool?.category ?? 'utilities');
            return (
              <div
                key={slug}
                className="p-5 bg-[var(--surface)] jk-tactile rounded-2xl flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: cat.accentVar,
                        color: '#1f1f1f'
                      }}
                    >
                      <CategoryIcon category={cat.id} className="w-4 h-4" />
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/tools/${slug}/`)}
                      className="font-semibold text-sm text-start truncate hover:text-[var(--primary)] cursor-pointer transition-colors"
                    >
                      {meta.name}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFavorite(slug)}
                    aria-label={t('toolShell.favoriteRemove')}
                    className="p-1.5 rounded-full hover:bg-[var(--surface-hover)] shrink-0 cursor-pointer transition-colors"
                  >
                    <Star className="w-4 h-4" fill="#fbbc04" stroke="#fbbc04" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(`/tools/${slug}/`)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer self-end"
                >
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
