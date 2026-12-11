import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useT } from '../../i18n';
import { CATEGORY_METAS, getCategoryMeta, searchTools } from '../../tools/registry';
import { CategoryIcon } from '../layout/Icons';

export interface CommandPaletteDialogProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (canonicalPath: string) => void;
}

interface PaletteItem {
  id: string;
  kind: 'page' | 'tool';
  title: string;
  subtitle: string;
  path: string;
  accent: string;
}

export function CommandPaletteDialog({
  open,
  onClose,
  onNavigate
}: CommandPaletteDialogProps) {
  const { t, toolMeta } = useT();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setQuery('');
      setActiveIndex(0);
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const matchedTools = searchTools(query, 18).map((tool) => {
      const catMeta = getCategoryMeta(tool.category);
      const meta = toolMeta(tool.slug);
      return {
        id: `tool:${tool.slug}`,
        kind: 'tool' as const,
        title: meta.name,
        subtitle: `${t(`categories.${tool.category}.name`)} · /tools/${tool.slug}/`,
        path: `/tools/${tool.slug}/`,
        accent: catMeta.accentVar
      };
    });

    const staticPages: PaletteItem[] = [
      { id: 'page:home', kind: 'page', title: t('nav.home'), subtitle: '/', path: '/', accent: 'var(--accent-blue)' },
      { id: 'page:recent', kind: 'page', title: t('nav.recent'), subtitle: '/recent/', path: '/recent/', accent: 'var(--accent-mint)' },
      { id: 'page:favorites', kind: 'page', title: t('nav.favorites'), subtitle: '/favorites/', path: '/favorites/', accent: 'var(--accent-yellow)' },
      { id: 'page:career', kind: 'page', title: t('nav.career'), subtitle: '/career/', path: '/career/', accent: 'var(--accent-sky)' },
      { id: 'page:contact', kind: 'page', title: t('nav.contact'), subtitle: '/contact/', path: '/contact/', accent: 'var(--accent-lavender)' },
      { id: 'page:privacy', kind: 'page', title: t('nav.privacy'), subtitle: '/privacy/', path: '/privacy/', accent: 'var(--accent-mint)' },
      { id: 'page:settings', kind: 'page', title: t('nav.settings'), subtitle: '/settings/', path: '/settings/', accent: 'var(--accent-orange)' },
      ...CATEGORY_METAS.map((cat) => ({
        id: `cat:${cat.id}`,
        kind: 'page' as const,
        title: t(`categories.${cat.id}.name`),
        subtitle: `/${cat.id}/`,
        path: `/${cat.id}/`,
        accent: cat.accentVar
      }))
    ];

    const filteredPages = q
      ? staticPages.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.path.toLowerCase().includes(q)
        )
      : staticPages.slice(0, 8);

    return [...matchedTools, ...filteredPages].slice(0, 24);
  }, [query, t, toolMeta]);

  useEffect(() => {
    setActiveIndex((idx) => (items.length === 0 ? 0 : Math.min(idx, items.length - 1)));
  }, [items.length]);

  const handleSelect = (item: PaletteItem) => {
    onClose();
    onNavigate(item.path);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={t('dialogs.commandPalette.title')}
      className="jk-dialog"
      {...({ closedby: 'any' } as Record<string, string>)}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <div className="flex flex-col max-h-[80vh]">
        <div
          className="flex items-center gap-3 px-5 py-3.5 bg-[var(--surface)]"
          style={{ borderBlockEnd: 'var(--border)' }}
        >
          <Search className="w-5 h-5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((i) => (items.length ? (i + 1) % items.length : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((i) =>
                  items.length ? (i - 1 + items.length) % items.length : 0
                );
              } else if (e.key === 'Enter' && items[activeIndex]) {
                e.preventDefault();
                handleSelect(items[activeIndex]);
              }
            }}
            placeholder={t('dialogs.commandPalette.placeholder')}
            aria-label={t('dialogs.commandPalette.title')}
            className="flex-1 bg-transparent text-sm sm:text-base font-normal focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-full hover:bg-[var(--surface-hover)] text-[var(--ink-muted)] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto jk-scroll-area p-2.5 space-y-1">
          {items.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-[var(--ink-muted)]">
              {t('dialogs.commandPalette.empty')}
            </div>
          ) : (
            items.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(item)}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-start cursor-pointer rounded-xl transition-colors"
                  style={{
                    backgroundColor: selected ? 'var(--primary-container)' : 'transparent',
                    color: selected ? 'var(--primary-container-ink)' : 'var(--ink)'
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-7 h-7 shrink-0 inline-flex items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: item.accent,
                        color: '#1f1f1f'
                      }}
                    >
                      {item.id.startsWith('cat:') ? (
                        <CategoryIcon category={item.id.slice(4) as never} className="w-3.5 h-3.5" />
                      ) : (
                        <span className="font-mono-jk text-[10px] font-bold">
                          {item.kind === 'tool' ? 'T' : 'P'}
                        </span>
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{item.title}</div>
                      <div
                        className="font-mono-jk text-[11px] truncate opacity-75"
                      >
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 opacity-70" aria-hidden="true" />
                </button>
              );
            })
          )}
        </div>

        <div
          className="px-5 py-2.5 bg-[var(--bg-subtle)] text-[11px] text-[var(--ink-muted)] flex items-center justify-between"
          style={{ borderBlockStart: 'var(--border)' }}
        >
          <span>{t('dialogs.commandPalette.navHint')}</span>
          <span className="font-medium">{items.length}</span>
        </div>
      </div>
    </dialog>
  );
}
