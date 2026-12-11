import { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Clock,
  Globe,
  GraduationCap,
  Home,
  Mail,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldCheck,
  Star
} from 'lucide-react';
import type { CategoryId, LocaleCode, ParsedRoute } from '../../types/tool';
import { SUPPORTED_LOCALES, useT } from '../../i18n';
import { setSidebarCollapsed, usePreferences } from '../../state/preferences';
import { CATEGORY_METAS, getToolsByCategory } from '../../tools/registry';
import { resolveAssetUrl } from '../../utils/assets';
import { CategoryIcon, XLogoIcon } from './Icons';

export interface SidebarProps {
  route: ParsedRoute;
  onNavigate: (canonicalPath: string) => void;
  onOpenSearch: () => void;
  onChangeLocale?: (locale: LocaleCode) => void;
  compactDrawer?: boolean;
  onCloseDrawer?: () => void;
}

export function Sidebar({
  route,
  onNavigate,
  onOpenSearch,
  onChangeLocale,
  compactDrawer = false,
  onCloseDrawer
}: SidebarProps) {
  const { t, locale, toolMeta } = useT();
  const { sidebarCollapsed } = usePreferences();
  const collapsed = !compactDrawer && sidebarCollapsed;

  const initialExpanded: CategoryId | null =
    route.kind === 'category' ? route.category : null;
  const [expandedCat, setExpandedCat] = useState<CategoryId | null>(initialExpanded);

  const navigateAndClose = (path: string) => {
    onNavigate(path);
    onCloseDrawer?.();
  };

  const renderCategoryRow = (catId: CategoryId, accent: string) => {
    const tools = getToolsByCategory(catId);
    const isCurrentCategory = route.kind === 'category' && route.category === catId;
    const isExpanded = !collapsed && expandedCat === catId;
    const featuredSlice = tools.slice(0, 4);

    return (
      <div key={catId} className="space-y-0.5">
        <button
          type="button"
          onClick={() => {
            if (collapsed) {
              navigateAndClose(`/${catId}/`);
              return;
            }
            setExpandedCat((prev) => (prev === catId ? null : catId));
          }}
          aria-expanded={isExpanded}
          title={collapsed ? t(`categories.${catId}.name`) : undefined}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 text-sm font-medium transition-colors cursor-pointer rounded-full"
          style={{
            backgroundColor: isCurrentCategory
              ? 'var(--primary-container)'
              : isExpanded
                ? 'var(--surface-hover)'
                : 'transparent',
            color: isCurrentCategory ? 'var(--primary-container-ink)' : 'var(--ink)'
          }}
        >
          <span className="flex items-center gap-3 min-w-0">
            <span
              className="w-7 h-7 shrink-0 inline-flex items-center justify-center rounded-lg"
              style={{
                backgroundColor: accent,
                color: '#1f1f1f'
              }}
            >
              <CategoryIcon category={catId} className="w-3.5 h-3.5" />
            </span>
            {!collapsed && (
              <span className="truncate font-medium">{t(`categories.${catId}.name`)}</span>
            )}
          </span>
          {!collapsed && (
            <span className="flex items-center gap-1.5 shrink-0 text-xs text-[var(--ink-muted)]">
              <span className="tabular-nums">{tools.length}</span>
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </span>
          )}
        </button>

        {isExpanded && (
          <div
            className="ms-5 ps-3 py-1 space-y-0.5"
            style={{ borderInlineStart: '1px solid var(--border-color)' }}
          >
            {featuredSlice.map((tool) => {
              const activeTool = route.kind === 'tool' && route.slug === tool.slug;
              return (
                <button
                  key={tool.slug}
                  type="button"
                  onClick={() => navigateAndClose(`/tools/${tool.slug}/`)}
                  className="block w-full text-start text-xs py-1.5 px-3 rounded-full cursor-pointer truncate transition-colors hover:bg-[var(--surface-hover)]"
                  style={{
                    fontWeight: activeTool ? 600 : 400,
                    backgroundColor: activeTool ? 'var(--primary-container)' : 'transparent',
                    color: activeTool ? 'var(--primary-container-ink)' : 'var(--ink-muted)'
                  }}
                >
                  {toolMeta(tool.slug).name}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => navigateAndClose(`/${catId}/`)}
              className="block w-full text-start text-xs font-semibold py-1.5 px-3 rounded-full cursor-pointer text-[var(--primary)] hover:bg-[var(--surface-hover)] transition-colors"
            >
              {tools.length > 0
                ? t('nav.allCount', { count: tools.length })
                : t('nav.openCategory', { name: t(`categories.${catId}.name`) })}
            </button>
          </div>
        )}
      </div>
    );
  };

  const firstSix = CATEGORY_METAS.slice(0, 6);
  const remainingSix = CATEGORY_METAS.slice(6);

  const navPillClass =
    'w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-full transition-colors cursor-pointer hover:bg-[var(--surface-hover)]';

  const primaryBtnStyle = (active: boolean) => ({
    backgroundColor: active ? 'var(--primary-container)' : 'transparent',
    color: active ? 'var(--primary-container-ink)' : 'var(--ink)',
    fontWeight: active ? 600 : 500
  });

  return (
    <aside
      className={compactDrawer ? 'flex flex-col h-full bg-[var(--bg-subtle)]' : 'jk-sidebar'}
      data-collapsed={collapsed ? 'true' : 'false'}
      aria-label="Primary navigation"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-4 h-16 shrink-0">
        <button
          type="button"
          onClick={() => navigateAndClose('/')}
          className="flex items-center gap-2.5 min-w-0 cursor-pointer text-start group"
        >
          <img
            src={resolveAssetUrl('icon.svg')}
            alt="ToolBox"
            width={30}
            height={30}
            className="w-7.5 h-7.5 shrink-0 rounded-lg shadow-xs"
          />
          {!collapsed && (
            <span className="font-semibold tracking-tight text-base truncate text-[var(--ink)]">
              {t('nav.brand')}
            </span>
          )}
        </button>

        {!compactDrawer && (
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!collapsed)}
            aria-label={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
            title={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
            className="p-2 cursor-pointer text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)] rounded-full transition-colors"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {/* Google-style Pill Search Trigger */}
      <div className="px-3 pb-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            onOpenSearch();
            onCloseDrawer?.();
          }}
          aria-label={t('nav.searchPlaceholder')}
          className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-medium bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] rounded-full cursor-pointer jk-tactile-sm"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Search className="w-4 h-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
            {!collapsed && <span className="truncate">{t('nav.searchPlaceholder')}</span>}
          </span>
          {!collapsed && (
            <span className="flex items-center gap-1 shrink-0">
              <kbd className="jk-keycap">⌘</kbd>
              <kbd className="jk-keycap">K</kbd>
            </span>
          )}
        </button>
      </div>

      {/* Scrollable Nav & Categories */}
      <nav className="flex-1 overflow-y-auto jk-scroll-area px-3 pb-3 space-y-4">
        <div className="space-y-0.5">
          <button
            type="button"
            onClick={() => navigateAndClose('/')}
            className={navPillClass}
            style={primaryBtnStyle(route.kind === 'home')}
            title={collapsed ? t('nav.home') : undefined}
          >
            <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>{t('nav.home')}</span>}
          </button>
          <button
            type="button"
            onClick={() => navigateAndClose('/recent/')}
            className={navPillClass}
            style={primaryBtnStyle(route.kind === 'recent')}
            title={collapsed ? t('nav.recent') : undefined}
          >
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>{t('nav.recent')}</span>}
          </button>
          <button
            type="button"
            onClick={() => navigateAndClose('/favorites/')}
            className={navPillClass}
            style={primaryBtnStyle(route.kind === 'favorites')}
            title={collapsed ? t('nav.favorites') : undefined}
          >
            <Star className="w-4 h-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>{t('nav.favorites')}</span>}
          </button>
        </div>

        <div className="space-y-0.5 pt-2" style={{ borderBlockStart: 'var(--border)' }}>
          {!collapsed && (
            <div className="px-3 pt-1 pb-1.5 text-[11px] font-semibold tracking-wider uppercase text-[var(--ink-subtle)]">
              {t('nav.toolsHeading')}
            </div>
          )}
          {firstSix.map((meta) => renderCategoryRow(meta.id, meta.accentVar))}

          <button
            type="button"
            onClick={() => navigateAndClose('/career/')}
            title={collapsed ? t('nav.career') : undefined}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 text-sm font-medium rounded-full transition-colors cursor-pointer hover:bg-[var(--surface-hover)]"
            style={primaryBtnStyle(route.kind === 'career')}
          >
            <span className="flex items-center gap-3 min-w-0">
              <span
                className="w-7 h-7 shrink-0 inline-flex items-center justify-center rounded-lg"
                style={{
                  backgroundColor: 'var(--accent-sky)',
                  color: '#1f1f1f'
                }}
              >
                <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              {!collapsed && <span className="truncate">{t('nav.career')}</span>}
            </span>
            {!collapsed && (
              <span className="flex items-center gap-1.5 shrink-0 text-xs text-[var(--ink-muted)]">
                <span>1</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            )}
          </button>

          {remainingSix.map((meta) => renderCategoryRow(meta.id, meta.accentVar))}
        </div>
      </nav>

      {/* Sticky Footer */}
      <div
        className="p-3 space-y-1 shrink-0 bg-[var(--bg-subtle)]"
        style={{ borderBlockStart: 'var(--border)' }}
      >
        {compactDrawer && onChangeLocale && (
          <label className="w-full flex items-center gap-2.5 px-3 py-2 mb-1 text-xs font-medium bg-[var(--surface)] rounded-full border border-[var(--border-color)] cursor-pointer">
            <Globe className="w-3.5 h-3.5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
            <select
              aria-label={t('topBar.languageLabel')}
              value={locale}
              onChange={(e) => {
                onChangeLocale(e.target.value as LocaleCode);
                onCloseDrawer?.();
              }}
              className="w-full bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc.code} value={loc.code}>
                  {loc.code.toUpperCase()} · {loc.nativeName}
                </option>
              ))}
            </select>
          </label>
        )}

        <a
          href="https://x.com/arorabuilds"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold g-btn-tonal mb-1"
          title={t('nav.followOnX')}
        >
          <XLogoIcon className="w-3.5 h-3.5 shrink-0" />
          {!collapsed && <span className="truncate">{t('nav.followOnX')}</span>}
        </a>

        <button
          type="button"
          onClick={() => navigateAndClose('/contact/')}
          className="w-full flex items-center gap-3 px-3 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer hover:bg-[var(--surface-hover)]"
          style={primaryBtnStyle(route.kind === 'contact')}
          title={collapsed ? t('nav.contact') : undefined}
        >
          <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {!collapsed && <span>{t('nav.contact')}</span>}
        </button>

        <button
          type="button"
          onClick={() => navigateAndClose('/privacy/')}
          className="w-full flex items-center gap-3 px-3 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer hover:bg-[var(--surface-hover)]"
          style={primaryBtnStyle(route.kind === 'privacy')}
          title={collapsed ? t('nav.privacy') : undefined}
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {!collapsed && <span>{t('nav.privacy')}</span>}
        </button>

        <button
          type="button"
          onClick={() => navigateAndClose('/settings/')}
          className="w-full flex items-center gap-3 px-3 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer hover:bg-[var(--surface-hover)]"
          style={primaryBtnStyle(route.kind === 'settings')}
          title={collapsed ? t('nav.settings') : undefined}
        >
          <Settings className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {!collapsed && <span>{t('nav.settings')}</span>}
        </button>
      </div>
    </aside>
  );
}
