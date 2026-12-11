import { useRef, useState } from 'react';
import {
  ArrowRight,
  ClipboardPaste,
  FileUp,
  Mail,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users
} from 'lucide-react';
import { useT } from '../../i18n';
import { toggleFavorite, useFavorites } from '../../state/favorites-recents';
import {
  CATEGORY_METAS,
  getFeaturedTools,
  getToolsByCategory
} from '../../tools/registry';
import { resolveAssetUrl } from '../../utils/assets';
import { CategoryIcon, XLogoIcon } from '../layout/Icons';

export interface HomePageProps {
  onNavigate: (canonicalPath: string) => void;
  onFilePicked: (file: File, source: 'drop' | 'pick' | 'paste') => void;
  onTriggerPaste: () => void;
  onOpenSearch?: () => void;
}

export function HomePage({
  onNavigate,
  onFilePicked,
  onTriggerPaste,
  onOpenSearch
}: HomePageProps) {
  const { t, toolMeta } = useT();
  const favorites = useFavorites();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const featuredTools = getFeaturedTools(8);

  return (
    <div className="px-4 sm:px-8 py-6 sm:py-10 max-w-6xl mx-auto space-y-12">
      {/* Google-Inspired Hero + Quick Workspace Dropzone */}
      <section className="space-y-8">
        <div className="max-w-3xl mx-auto text-center space-y-5">
          {/* Clean Status & Reach Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="jk-pill jk-pill-mint">
              <span className="w-2 h-2 rounded-full bg-current inline-block" aria-hidden="true" />
              <span>{t('home.eyebrow')}</span>
            </span>
            <span className="jk-pill jk-pill-yellow">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('home.usersBadge')}</span>
            </span>
          </div>

          {/* Crisp Display Headline */}
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.12] text-[var(--ink)]">
            <span>{t('home.headlinePart1')} </span>
            <span className="inline-flex flex-wrap items-center justify-center gap-x-2">
              <span>{t('home.headlinePart2')}</span>
              <span className="jk-browser-highlight">{t('home.headlineHighlight')}</span>
            </span>
          </h1>

          {/* Subcopy */}
          <p className="text-base sm:text-lg leading-relaxed max-w-2xl mx-auto text-[var(--ink-muted)]">
            {t('home.subcopyPrefix')}{' '}
            <strong className="text-[var(--ink)] font-semibold">{t('home.subcopyBold')}</strong>{' '}
            {t('home.subcopySuffix')}
          </p>

          {/* Google-Style Central Pill Search Bar */}
          {onOpenSearch && (
            <div className="max-w-xl mx-auto pt-1">
              <button
                type="button"
                onClick={onOpenSearch}
                className="w-full flex items-center justify-between gap-3 px-5 py-3.5 bg-[var(--surface)] rounded-full border border-[var(--border-color)] hover:border-[var(--border-strong)] cursor-pointer transition-all text-start"
                style={{ boxShadow: 'var(--shadow-md)' }}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Search className="w-5 h-5 text-[var(--primary)] shrink-0" aria-hidden="true" />
                  <span className="text-sm sm:text-base text-[var(--ink-muted)] truncate">
                    {t('nav.searchPlaceholder')}
                  </span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 shrink-0">
                  <kbd className="jk-keycap">⌘</kbd>
                  <kbd className="jk-keycap">K</kbd>
                </span>
              </button>
            </div>
          )}

          {/* Quick Category Pills (swipeable strip on phones, centered wrap on desktop) */}
          <div className="flex sm:flex-wrap sm:justify-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 py-1">
            {CATEGORY_METAS.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate(`/${cat.id}/`)}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--surface)] border border-[var(--border-color)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)] cursor-pointer transition-colors"
              >
                <span
                  className="w-4 h-4 rounded-full inline-flex items-center justify-center"
                  style={{ backgroundColor: cat.accentVar, color: '#1f1f1f' }}
                >
                  <CategoryIcon category={cat.id} className="w-2.5 h-2.5" />
                </span>
                <span>{t(`categories.${cat.id}.name`)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 2-Column Workspace Dropzone + Quick Links */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_0.85fr] gap-6 items-stretch">
          {/* Google Drive-style Universal Dropzone Card */}
          <div
            data-drag-over={dragOver ? 'true' : 'false'}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const dropped = e.dataTransfer.files?.[0];
              if (dropped) onFilePicked(dropped, 'drop');
            }}
            className="jk-dropzone-striped p-6 sm:p-8 flex flex-col justify-between gap-6"
          >
            <input
              ref={fileInputRef}
              type="file"
              aria-label={t('home.chooseFile')}
              className="sr-only"
              onChange={(e) => {
                const picked = e.target.files?.[0];
                if (picked) onFilePicked(picked, 'pick');
                e.target.value = '';
              }}
            />

            <div className="flex items-start justify-between gap-4">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--primary-container)',
                  color: 'var(--primary)'
                }}
              >
                <FileUp className="w-6 h-6" aria-hidden="true" />
              </div>

              <span className="jk-pill jk-pill-yellow">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('home.dropBadge')}</span>
              </span>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--ink)]">
                {t('home.dropTitle')}
              </h2>
              <p className="text-sm text-[var(--ink-muted)]">{t('home.dropSubtitle')}</p>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 pt-1">
              <div className="flex flex-col xs:flex-row sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-5 py-2.5 text-sm g-btn-primary w-full sm:w-auto"
                >
                  {t('home.chooseFile')}
                </button>

                <button
                  type="button"
                  onClick={onTriggerPaste}
                  className="px-4 py-2.5 text-sm g-btn-outlined w-full sm:w-auto"
                >
                  <ClipboardPaste className="w-4 h-4 text-[var(--ink-muted)]" aria-hidden="true" />
                  <span>{t('home.pasteBtn')}</span>
                  <kbd className="jk-keycap hidden sm:inline-flex">⌘V</kbd>
                </button>
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--pill-mint-ink)]">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>{t('home.nothingLeaves')}</span>
              </span>
            </div>
          </div>

          {/* Right Info & Stats Card */}
          <aside className="flex flex-col justify-between gap-4" aria-label="Highlights">
            {/* Clean 3-Stat Card */}
            <div className="jk-surface p-5 grid grid-cols-3 divide-x divide-[var(--border-color)] rtl:divide-x-reverse">
              <div className="pe-3 text-center">
                <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--primary)]">
                  {t('home.statToolsValue')}
                </div>
                <div className="text-xs font-medium text-[var(--ink-muted)] mt-0.5">
                  {t('home.statToolsLabel')}
                </div>
              </div>
              <div className="px-3 text-center">
                <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink)]">
                  {t('home.statCategoriesValue')}
                </div>
                <div className="text-xs font-medium text-[var(--ink-muted)] mt-0.5">
                  {t('home.statCategoriesLabel')}
                </div>
              </div>
              <div className="ps-3 text-center">
                <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--pill-mint-ink)]">
                  {t('home.statUploadsValue')}
                </div>
                <div className="text-xs font-medium text-[var(--ink-muted)] mt-0.5">
                  {t('home.statUploadsLabel')}
                </div>
              </div>
            </div>

            {/* Clean Sponsor / Community Card */}
            <div className="jk-surface p-5 flex-1 flex flex-col justify-between gap-4 bg-[var(--surface-raised)]">
              <div className="flex items-start gap-3.5">
                <img
                  src={resolveAssetUrl('icon.svg')}
                  alt="ToolBox"
                  width={44}
                  height={44}
                  className="w-11 h-11 shrink-0 rounded-xl"
                />
                <div className="min-w-0 space-y-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--primary)]">
                    {t('home.sponsorAvailable')}
                  </div>
                  <div className="text-base font-semibold leading-snug text-[var(--ink)]">
                    {t('home.sponsorTitle')}
                  </div>
                  <div className="text-xs text-[var(--ink-muted)]">
                    {t('home.sponsorReach')}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="mailto:wickedcroc@gmail.com?subject=Sponsoring%20Jellykit%20Site"
                  className="px-4 py-2 text-xs g-btn-tonal"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('home.ctaContact')}</span>
                </a>
                <a
                  href="https://x.com/arorabuilds"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 text-xs g-btn-outlined"
                >
                  <XLogoIcon className="w-3.5 h-3.5" />
                  <span>@arorabuilds</span>
                </a>
              </div>
            </div>
          </aside>
        </div>

        <p className="text-center text-xs text-[var(--ink-subtle)]">
          An independent browser toolbox inspired by{' '}
          <a href="https://jellykit.site/" className="underline underline-offset-2 hover:text-[var(--ink)]">
            Abhinav Jha’s Jellykit
          </a>
          . ToolBox is unaffiliated with jellykit.site.
        </p>
      </section>

      {/* Featured Tools */}
      {featuredTools.length > 0 && (
        <section aria-labelledby="featured-tools-heading" className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 id="featured-tools-heading" className="text-xl font-semibold tracking-tight">
              {t('home.popularHeading')}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredTools.map((tool) => {
              const cat = CATEGORY_METAS.find((c) => c.id === tool.category) ?? CATEGORY_METAS[0];
              const meta = toolMeta(tool.slug);
              const starred = favorites.includes(tool.slug);
              return (
                <div
                  key={tool.slug}
                  className="p-4 bg-[var(--surface)] jk-tactile rounded-2xl flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="w-9 h-9 inline-flex items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: cat.accentVar,
                          color: '#1f1f1f'
                        }}
                      >
                        <CategoryIcon category={tool.category} className="w-4 h-4" />
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(tool.slug)}
                        aria-label={starred ? t('toolShell.favoriteRemove') : t('toolShell.favoriteAdd')}
                        className="p-1.5 rounded-full hover:bg-[var(--surface-hover)] cursor-pointer transition-colors"
                      >
                        <Star
                          className="w-4 h-4"
                          fill={starred ? '#fbbc04' : 'none'}
                          stroke={starred ? '#fbbc04' : 'currentColor'}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/tools/${tool.slug}/`)}
                      className="block text-start font-semibold text-sm hover:text-[var(--primary)] cursor-pointer transition-colors"
                    >
                      {meta.name}
                    </button>
                    <p className="text-xs text-[var(--ink-muted)] line-clamp-2 leading-relaxed">
                      {meta.shortDesc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 12 Categories Overview Grid */}
      <section aria-labelledby="categories-overview-heading" className="space-y-4">
        <div>
          <h2 id="categories-overview-heading" className="text-xl font-semibold tracking-tight">
            {t('home.categoriesHeading')}
          </h2>
          <p className="text-sm text-[var(--ink-muted)] mt-0.5">{t('home.categoriesSub')}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORY_METAS.map((cat) => {
            const count = getToolsByCategory(cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate(`/${cat.id}/`)}
                className="p-5 text-start bg-[var(--surface)] jk-tactile rounded-2xl cursor-pointer flex flex-col justify-between gap-3 group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-10 h-10 shrink-0 inline-flex items-center justify-center rounded-xl transition-transform group-hover:scale-105"
                      style={{
                        backgroundColor: cat.accentVar,
                        color: '#1f1f1f'
                      }}
                    >
                      <CategoryIcon category={cat.id} className="w-5 h-5" />
                    </span>
                    <h3 className="text-base font-semibold tracking-tight group-hover:text-[var(--primary)] transition-colors">
                      {t(`categories.${cat.id}.name`)}
                    </h3>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-0.5 bg-[var(--bg-subtle)] text-[var(--ink-muted)] rounded-full tabular-nums">
                    {count}
                  </span>
                </div>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  {t(`categories.${cat.id}.description`)}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] pt-0.5">
                  <span>{t('nav.openCategory', { name: t(`categories.${cat.id}.name`) })}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
