import { useState } from 'react';
import { Monitor, Moon, Sun, Trash2 } from 'lucide-react';
import type { LocaleCode, ThemeMode } from '../../types/tool';
import { SUPPORTED_LOCALES, useT } from '../../i18n';
import {
  clearAllLocalData,
  setSidebarCollapsed,
  setTheme,
  usePreferences
} from '../../state/preferences';

export interface SettingsPageProps {
  onChangeLocale: (locale: LocaleCode) => void;
}

export function SettingsPage({
  onChangeLocale
}: SettingsPageProps) {
  const { t } = useT();
  const { theme, locale, sidebarCollapsed } = usePreferences();
  const [cleared, setCleared] = useState(false);

  const themes: Array<{ mode: ThemeMode; label: string; icon: typeof Sun }> = [
    { mode: 'light', label: t('pages.settings.themeLight'), icon: Sun },
    { mode: 'dark', label: t('pages.settings.themeDark'), icon: Moon },
    { mode: 'system', label: t('pages.settings.themeSystem'), icon: Monitor }
  ];

  const handleClear = async () => {
    await clearAllLocalData();
    setCleared(true);
  };

  return (
    <div className="px-4 sm:px-8 py-6 sm:py-8 max-w-3xl mx-auto space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
          {t('pages.settings.title')}
        </h1>
        <p className="text-sm text-[var(--ink-muted)]">
          {t('pages.settings.subtitle')}
        </p>
      </header>

      {/* Theme */}
      <section className="p-6 jk-surface space-y-3">
        <h2 className="text-base font-semibold tracking-tight">
          {t('pages.settings.appearanceTitle')}
        </h2>
        <div className="grid grid-cols-3 gap-2 sm:gap-2.5 max-w-md">
          {themes.map(({ mode, label, icon: Icon }) => {
            const active = theme === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setTheme(mode)}
                aria-pressed={active}
                className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-2.5 text-xs sm:text-sm font-medium rounded-2xl sm:rounded-full cursor-pointer transition-all"
                style={{
                  backgroundColor: active ? 'var(--primary-container)' : 'var(--bg-subtle)',
                  color: active ? 'var(--primary-container-ink)' : 'var(--ink)',
                  border: active ? '1px solid var(--primary)' : '1px solid transparent'
                }}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate max-w-full">{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Language */}
      <section className="p-6 jk-surface space-y-3">
        <h2 className="text-base font-semibold tracking-tight">
          {t('pages.settings.languageTitle')}
        </h2>
        <p className="text-xs text-[var(--ink-muted)]">{t('pages.settings.languageHint')}</p>
        <select
          aria-label={t('pages.settings.languageTitle')}
          value={locale}
          onChange={(e) => onChangeLocale(e.target.value as LocaleCode)}
          className="jk-select max-w-sm w-full"
        >
          {SUPPORTED_LOCALES.map((loc) => (
            <option key={loc.code} value={loc.code}>
              {loc.code.toUpperCase()} — {loc.nativeName} ({loc.englishName}) [{loc.dir.toUpperCase()}]
            </option>
          ))}
        </select>
      </section>

      {/* Workspace */}
      <section className="p-6 jk-surface space-y-4">
        <h2 className="text-base font-semibold tracking-tight">
          {t('pages.settings.workspaceTitle')}
        </h2>

        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <span className="text-sm font-medium">{t('pages.settings.sidebarLabel')}</span>
          <input
            type="checkbox"
            checked={sidebarCollapsed}
            onChange={(e) => setSidebarCollapsed(e.target.checked)}
            className="w-4.5 h-4.5 accent-[var(--primary)] cursor-pointer"
          />
        </label>
      </section>

      {/* Data Wipe */}
      <section className="p-6 jk-surface space-y-3">
        <h2 className="text-base font-semibold tracking-tight">
          {t('pages.settings.dataTitle')}
        </h2>
        <p className="text-xs text-[var(--ink-muted)]">{t('pages.settings.dataDesc')}</p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-full bg-[#fce8e6] text-[#c5221f] hover:brightness-95 cursor-pointer transition-all"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>{t('pages.settings.clearAllBtn')}</span>
          </button>

          {cleared && (
            <span className="jk-pill jk-pill-mint">{t('pages.settings.clearAllDone')}</span>
          )}
        </div>
      </section>
    </div>
  );
}
