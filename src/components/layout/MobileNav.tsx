import { useEffect } from 'react';
import { Clock, Home, Search, Settings, Star, X } from 'lucide-react';
import type { ParsedRoute } from '../../types/tool';
import { useT } from '../../i18n';
import { Sidebar } from './Sidebar';

export interface MobileNavProps {
  open: boolean;
  route: ParsedRoute;
  onClose: () => void;
  onNavigate: (canonicalPath: string) => void;
  onOpenSearch: () => void;
}

export function MobileNav({
  open,
  route,
  onClose,
  onNavigate,
  onOpenSearch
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
    { kind: 'search', path: '', label: t('topBar.searchHint'), icon: Search },
    { kind: 'recent', path: '/recent/', label: t('nav.recent'), icon: Clock },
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
            className="relative z-10 w-[296px] max-w-[85vw] h-full bg-[var(--bg-subtle)] flex flex-col rounded-e-3xl overflow-hidden"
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
              compactDrawer
              onCloseDrawer={onClose}
            />
          </div>
        </div>
      )}

      {/* Material 3 Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)]/95 backdrop-blur-md flex items-center justify-around py-1.5 px-2"
        style={{ borderBlockStart: 'var(--border)' }}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.kind !== 'search' && route.kind === item.kind;
          return (
            <button
              key={item.kind}
              type="button"
              onClick={() => (item.kind === 'search' ? onOpenSearch() : onNavigate(item.path))}
              className="flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium cursor-pointer min-w-[56px]"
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
              <span className={active ? 'font-semibold' : ''}>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
