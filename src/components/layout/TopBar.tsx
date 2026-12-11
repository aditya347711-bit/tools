import type { ReactNode } from 'react';
import { ClipboardPaste, FileUp, Globe, Menu, Moon, Search, Settings, Sun } from 'lucide-react';
import type { LocaleCode, ParsedRoute } from '../../types/tool';
import { SUPPORTED_LOCALES, useT } from '../../i18n';
import { toggleLightDarkTheme, usePreferences } from '../../state/preferences';

export interface TopBarProps {
  route: ParsedRoute;
  viewLabel: string;
  toolHeaderSlot?: ReactNode;
  toolActionsSlot?: ReactNode;
  onNavigate: (canonicalPath: string) => void;
  onChangeLocale: (locale: LocaleCode) => void;
  onOpenCommandPalette: () => void;
  onOpenFilePicker: () => void;
  onTriggerPaste: () => void;
  onOpenMobileMenu: () => void;
}

export function TopBar({
  route,
  viewLabel,
  toolHeaderSlot,
  toolActionsSlot,
  onNavigate,
  onChangeLocale,
  onOpenCommandPalette,
  onOpenFilePicker,
  onTriggerPaste,
  onOpenMobileMenu
}: TopBarProps) {
  const { t, locale } = useT();
  const { resolvedTheme } = usePreferences();
  const isToolRoute = route.kind === 'tool' && Boolean(toolHeaderSlot);

  return (
    <header className="jk-topbar flex-wrap sm:flex-nowrap">
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label={t('topBar.openMenu')}
          className="lg:hidden p-2 rounded-full hover:bg-[var(--surface-hover)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer shrink-0 transition-colors"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        {isToolRoute ? (
          <div className="min-w-0 flex-1">{toolHeaderSlot}</div>
        ) : (
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <span className="text-xs font-semibold tracking-wide uppercase text-[var(--ink-muted)] shrink-0 hidden md:inline">
              {viewLabel}
            </span>

            {/* Google-style Top Search Pill */}
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="flex-1 max-w-md flex items-center justify-between gap-2 px-3 sm:px-3.5 py-2 text-xs sm:text-sm bg-[var(--surface-raised)] hover:bg-[var(--surface-hover)] text-[var(--ink-muted)] hover:text-[var(--ink)] rounded-full border border-[var(--border-color)] cursor-pointer transition-colors min-w-0"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Search className="w-4 h-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                <span className="truncate">{t('nav.searchPlaceholder')}</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 shrink-0">
                <kbd className="jk-keycap">⌘</kbd>
                <kbd className="jk-keycap">K</kbd>
              </span>
            </button>

            <div className="hidden xl:flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] shrink-0">
              <button
                type="button"
                onClick={onOpenFilePicker}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] cursor-pointer transition-colors"
                title={t('topBar.openFileHint')}
              >
                <FileUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('topBar.openFileHint')}</span>
                <kbd className="jk-keycap">⌘O</kbd>
              </button>
              <button
                type="button"
                onClick={onTriggerPaste}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] cursor-pointer transition-colors"
                title={t('topBar.pasteHint')}
              >
                <ClipboardPaste className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('topBar.pasteHint')}</span>
                <kbd className="jk-keycap">⌘V</kbd>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {!isToolRoute && (
          <button
            type="button"
            onClick={onOpenFilePicker}
            aria-label={t('topBar.openFileHint')}
            title={t('topBar.openFileHint')}
            className="sm:hidden p-2 rounded-full hover:bg-[var(--surface-hover)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer transition-colors"
          >
            <FileUp className="w-4 h-4" aria-hidden="true" />
          </button>
        )}

        {toolActionsSlot && (
          <div className="hidden sm:flex items-center gap-1.5">{toolActionsSlot}</div>
        )}

        <label className="hidden sm:inline-flex items-center gap-1.5 bg-[var(--surface-raised)] hover:bg-[var(--surface-hover)] px-2.5 py-1.5 rounded-full border border-[var(--border-color)] cursor-pointer transition-colors">
          <Globe className="w-3.5 h-3.5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
          <span className="sr-only">{t('topBar.languageLabel')}</span>
          <select
            aria-label={t('topBar.languageLabel')}
            value={locale}
            onChange={(e) => onChangeLocale(e.target.value as LocaleCode)}
            className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
          >
            {SUPPORTED_LOCALES.map((loc) => (
              <option key={loc.code} value={loc.code}>
                {loc.code.toUpperCase()} · {loc.nativeName}
              </option>
            ))}
          </select>
        </label>

        <span className="jk-pill jk-pill-mint hidden md:inline-flex" title="100% local execution">
          <span
            className="w-2 h-2 rounded-full bg-current inline-block"
            aria-hidden="true"
          />
          <span>{t('topBar.localPill')}</span>
        </span>

        <button
          type="button"
          onClick={() => toggleLightDarkTheme()}
          aria-label={t('topBar.toggleTheme')}
          title={t('topBar.toggleTheme')}
          data-testid="theme-toggle"
          className="p-2 rounded-full hover:bg-[var(--surface-hover)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer transition-colors"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Moon className="w-4 h-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/settings/')}
          aria-label={t('topBar.settingsLabel')}
          title={t('topBar.settingsLabel')}
          className="hidden sm:inline-flex p-2 rounded-full hover:bg-[var(--surface-hover)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer transition-colors"
        >
          <Settings className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Mobile-only wrapped row for Tool header actions so phone titles never get squished */}
      {toolActionsSlot && (
        <div className="sm:hidden w-full flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 pb-0.5">
          {toolActionsSlot}
        </div>
      )}
    </header>
  );
}
