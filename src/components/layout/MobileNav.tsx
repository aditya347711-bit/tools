import { useEffect } from 'react';
import { Home, LayoutGrid, Search, Settings, Star, X } from 'lucide-react';
import type { LocaleCode, ParsedRoute } from '../../types/tool';
import { useT } from '../../i18n';
import { Sidebar } from './Sidebar';

export interface MobileNavProps {
  open: boolean;
  route: ParsedRoute;
  onOpenDrawer: () => void;
  onClose: () => void;
  onNavigate: (canonicalPath: string) => void;
  onOpenSearch: () => void;
  onChangeLocale: (locale: LocaleCode) => void;
}

export function MobileNav({
  open,
  route,
  onOpenDrawer,
  onClose,
  onNavigate,
  onOpenSearch,
  onChangeLocale
}: MobileNavProps) {
  const { t } = useT();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const navItems = [
    { kind: 'home', path: '/', label: t('nav.home'), icon: Home },
    { kind: 'tools', path: '', label: t('nav.toolsHeading'), icon: LayoutGrid },
    { kind: 'search', path: '', label: t('topBar.searchHint'), icon: Search },
    { kind: 'favorites', path: '/favorites/', label: t('nav.favorites'), icon: Star },
    { kind: 'settings', path: '/settings/', label: t('nav.settings'), icon: Settings }
  ] as const;

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <div
            className="relative z-10 w-[300px] max-w-[86vw] h-full bg-[var(--bg-subtle)] flex flex-col rounded-e-3xl overflow-hidden"
            style={{ boxShadow: 'var(--shadow-lg)' }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="absolute top-3.5 end-3 z-20 p-2 rounded-full bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--ink-muted)] cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <Sidebar
              route={route}
              onNavigate={onNavigate}
              onOpenSearch={onOpenSearch}
              onChangeLocale={onChangeLocale}
              compactDrawer
              onCloseDrawer={onClose}
            />
          </div>
        </div>
      )}

      {/* Material 3 Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)]/95 backdrop-blur-md flex items-center justify-around py-1.5 px-1"
        style={{
          borderBlockStart: 'var(--border)',
          paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))'
        }}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            (item.kind === 'tools' && (route.kind === 'category' || route.kind === 'tool')) ||
            (item.kind !== 'search' && item.kind !== 'tools' && route.kind === item.kind);
          const handleClick = () => {
            if (item.kind === 'search') {
              onOpenSearch();
            } else if (item.kind === 'tools') {
              onOpenDrawer();
            } else {
              onNavigate(item.path);
            }
          };
          return (
            <button
              key={item.kind}
              type="button"
              onClick={handleClick}
              className="flex flex-col items-center gap-0.5 px-1.5 py-1 text-[11px] font-medium cursor-pointer min-w-[56px] max-w-[76px]"
              style={{
                color: active ? 'var(--primary)' : 'var(--ink-muted)'
              }}
            >
              <span
                className="px-3.5 py-1 rounded-full transition-colors"
                style={{
                  backgroundColor: active ? 'var(--primary-container)' : 'transparent',
                  color: active ? 'var(--primary-container-ink)' : 'inherit'
                }}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className={`truncate max-w-full ${active ? 'font-semibold' : ''}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
