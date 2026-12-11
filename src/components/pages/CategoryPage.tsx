import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search, Star, X } from 'lucide-react';
import type { CategoryId } from '../../types/tool';
import { useT } from '../../i18n';
import { toggleFavorite, useFavorites } from '../../state/favorites-recents';
import { getCategoryMeta, getToolsByCategory } from '../../tools/registry';
import { CategoryIcon } from '../layout/Icons';

export interface CategoryPageProps {
  category: CategoryId;
  onNavigate: (canonicalPath: string) => void;
}

export function CategoryPage({ category, onNavigate }: CategoryPageProps) {
  const { t, toolMeta } = useT();
  const favorites = useFavorites();
  const [filter, setFilter] = useState('');

  const catMeta = getCategoryMeta(category);
  const allInCategory = getToolsByCategory(category);

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return allInCategory;
    return allInCategory.filter((tool) => {
      const meta = toolMeta(tool.slug);
      return (
        meta.name.toLowerCase().includes(q) ||
        tool.slug.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [allInCategory, filter, toolMeta]);

  return (
    <div className="px-4 sm:px-8 py-5 sm:py-8 max-w-6xl mx-auto space-y-5 sm:space-y-6">
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--primary)] cursor-pointer transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t('nav.home')}</span>
      </button>

      <header
        className="p-6 sm:p-7 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[var(--border-color)]"
        style={{
          backgroundColor: catMeta.accentVar,
          color: '#1f1f1f',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div className="flex items-start gap-4">
          <span className="w-12 h-12 shrink-0 inline-flex items-center justify-center bg-white/90 rounded-2xl shadow-xs">
            <CategoryIcon category={category} className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              {t(`categories.${category}.name`)}
            </h1>
            <p className="text-sm opacity-85 mt-1 max-w-2xl">
              {t(`categories.${category}.description`)}
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold px-3.5 py-1.5 bg-white/90 text-[#1f1f1f] rounded-full self-start sm:self-center shrink-0 shadow-xs">
          {t('pages.category.toolsCount', { count: allInCategory.length })}
        </span>
      </header>

      <div className="relative w-full sm:max-w-md">
        <Search
          className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-4 text-[var(--ink-muted)]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={t('pages.category.filterPlaceholder', {
            category: t(`categories.${category}.name`)
          })}
          aria-label={t('pages.category.filterPlaceholder', {
            category: t(`categories.${category}.name`)
          })}
          className="jk-input ps-10 pe-9 rounded-full!"
        />
        {filter && (
          <button
            type="button"
            onClick={() => setFilter('')}
            aria-label="Clear filter"
            className="absolute top-1/2 -translate-y-1/2 end-3 p-1 rounded-full hover:bg-[var(--surface-hover)] text-[var(--ink-muted)] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 text-center jk-surface space-y-2">
          <p className="text-sm font-medium text-[var(--ink-muted)]">
            {allInCategory.length === 0
              ? t('pages.category.emptyBatch')
              : t('pages.category.emptyFilter', { query: filter })}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((tool) => {
            const meta = toolMeta(tool.slug);
            const starred = favorites.includes(tool.slug);
            return (
              <div
                key={tool.slug}
                className="p-5 bg-[var(--surface)] jk-tactile rounded-2xl flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/tools/${tool.slug}/`)}
                      className="text-start font-semibold text-base hover:text-[var(--primary)] cursor-pointer transition-colors"
                    >
                      {meta.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(tool.slug)}
                      aria-label={
                        starred ? t('toolShell.favoriteRemove') : t('toolShell.favoriteAdd')
                      }
                      className="p-1.5 rounded-full hover:bg-[var(--surface-hover)] shrink-0 cursor-pointer transition-colors"
                    >
                      <Star
                        className="w-4 h-4"
                        fill={starred ? '#fbbc04' : 'none'}
                        stroke={starred ? '#fbbc04' : 'currentColor'}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    {meta.shortDesc}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--border-color)]">
                  <span className="font-mono-jk text-[11px] text-[var(--ink-subtle)] truncate me-2">
                    /tools/{tool.slug}/
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/tools/${tool.slug}/`)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer shrink-0"
                  >
                    <span>Open</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
