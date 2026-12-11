import {
  Component,
  createContext,
  Suspense,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ErrorInfo,
  type ReactNode
} from 'react';
import { GitFork, Star } from 'lucide-react';
import type { ToolDefinition } from '../../types/tool';
import { useT } from '../../i18n';
import { recordRecentTool, toggleFavorite, useFavorites } from '../../state/favorites-recents';
import { getCategoryMeta, getRelatedTools } from '../../tools/registry';
import { CategoryIcon } from '../layout/Icons';

export interface ToolShellContextValue {
  setStatusText: (text: string) => void;
  setHeaderActions: (actions: ReactNode) => void;
}

const ToolShellContext = createContext<ToolShellContextValue>({
  setStatusText: () => undefined,
  setHeaderActions: () => undefined
});

export function useToolShell(): ToolShellContextValue {
  return useContext(ToolShellContext);
}

class ToolErrorBoundary extends Component<
  { children: ReactNode; slug: string },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidUpdate(prevProps: { slug: string }) {
    if (prevProps.slug !== this.props.slug && this.state.error) {
      this.setState({ error: null });
    }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error captured locally for clean recovery UI
  }

  render() {
    if (this.state.error) {
      return (
        <div className="p-6 jk-surface space-y-3">
          <h2 className="text-base font-semibold">Local execution error</h2>
          <p className="text-sm text-[var(--ink-muted)]">{this.state.error.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            className="px-4 py-2 text-xs g-btn-primary"
          >
            Reset workspace
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export interface ToolHeaderBarProps {
  tool: ToolDefinition;
  onNavigate: (canonicalPath: string) => void;
}

export function ToolTopBarHeader({ tool, onNavigate }: ToolHeaderBarProps) {
  const { t, toolMeta } = useT();
  const favorites = useFavorites();
  const starred = favorites.includes(tool.slug);
  const catMeta = getCategoryMeta(tool.category);
  const meta = toolMeta(tool.slug);

  return (
    <div className="flex items-center gap-3 min-w-0">
      <button
        type="button"
        onClick={() => onNavigate(`/${tool.category}/`)}
        title={t(`categories.${tool.category}.name`)}
        className="w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-xl cursor-pointer transition-transform hover:scale-105"
        style={{
          backgroundColor: catMeta.accentVar,
          color: '#1f1f1f'
        }}
      >
        <CategoryIcon category={tool.category} className="w-4 h-4" />
      </button>

      <div className="min-w-0">
        <div className="text-[11px] font-medium text-[var(--ink-muted)] leading-none mb-0.5">
          {t(`categories.${tool.category}.name`)}
        </div>
        <h1 className="text-sm sm:text-base font-semibold tracking-tight truncate leading-tight">
          {meta.name}
        </h1>
      </div>

      <button
        type="button"
        onClick={() => toggleFavorite(tool.slug)}
        aria-label={starred ? t('toolShell.favoriteRemove') : t('toolShell.favoriteAdd')}
        aria-pressed={starred}
        title={starred ? t('toolShell.favoriteRemove') : t('toolShell.favoriteAdd')}
        className="p-2 rounded-full hover:bg-[var(--surface-hover)] cursor-pointer shrink-0 transition-colors"
      >
        <Star
          className="w-4 h-4"
          fill={starred ? '#fbbc04' : 'none'}
          stroke={starred ? '#fbbc04' : 'currentColor'}
          aria-hidden="true"
        />
      </button>

      <button
        type="button"
        onClick={() => {
          document.getElementById('related-tools')?.scrollIntoView({ behavior: 'smooth' });
        }}
        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)] rounded-full cursor-pointer shrink-0 transition-colors"
      >
        <GitFork className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t('toolShell.relatedBtn')}</span>
      </button>
    </div>
  );
}

export interface ToolShellProps {
  tool: ToolDefinition;
  initialFile?: File | null;
  onClearInitialFile?: () => void;
  onNavigate: (canonicalPath: string) => void;
  onHeaderActionsChange?: (actions: ReactNode) => void;
}

export function ToolShell({
  tool,
  initialFile,
  onClearInitialFile,
  onNavigate,
  onHeaderActionsChange
}: ToolShellProps) {
  const { t, toolMeta } = useT();
  const [statusText, setStatusText] = useState<string>('');
  const [ToolComponent, setToolComponent] = useState<React.ComponentType<{
    tool: ToolDefinition;
    initialFile?: File | null;
    onClearInitialFile?: () => void;
  }> | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    recordRecentTool(tool.slug);
    setStatusText('');
    onHeaderActionsChange?.(null);
  }, [tool.slug, onHeaderActionsChange]);

  useEffect(() => {
    let mounted = true;
    setToolComponent(null);
    setLoadError(null);
    tool
      .load()
      .then((mod) => {
        if (mounted) {
          setToolComponent(() => mod.default);
        }
      })
      .catch((err: unknown) => {
        if (mounted) {
          setLoadError(err instanceof Error ? err.message : 'Failed to load tool');
        }
      });
    return () => {
      mounted = false;
    };
  }, [tool]);

  const contextValue = useMemo<ToolShellContextValue>(
    () => ({
      setStatusText,
      setHeaderActions: (actions) => onHeaderActionsChange?.(actions)
    }),
    [onHeaderActionsChange]
  );

  const related = useMemo(() => getRelatedTools(tool, 6), [tool]);
  const meta = toolMeta(tool.slug);

  return (
    <ToolShellContext.Provider value={contextValue}>
      <div className="flex flex-col min-h-[calc(100vh-64px)] pb-24 lg:pb-0">
        {/* Interactive Workspace */}
        <section aria-label={meta.name} className="flex-1 p-3 sm:p-6 max-w-7xl w-full mx-auto">
          <ToolErrorBoundary slug={tool.slug}>
            {loadError ? (
              <div className="p-6 jk-surface space-y-2">
                <h2 className="text-base font-semibold">{t('toolShell.toolUnavailableTitle')}</h2>
                <p className="text-sm text-[var(--ink-muted)]">{loadError}</p>
              </div>
            ) : ToolComponent ? (
              <Suspense
                fallback={
                  <div className="p-8 jk-surface text-sm text-[var(--ink-muted)]">
                    {t('toolShell.loadingTool')}
                  </div>
                }
              >
                <ToolComponent
                  tool={tool}
                  initialFile={initialFile}
                  onClearInitialFile={onClearInitialFile}
                />
              </Suspense>
            ) : (
              <div className="p-8 jk-surface text-sm text-[var(--ink-muted)]">
                {t('toolShell.loadingTool')}
              </div>
            )}
          </ToolErrorBoundary>
        </section>

        {/* Bottom Status Bar */}
        <div
          className="px-4 sm:px-6 py-2.5 bg-[var(--surface)] text-xs flex flex-wrap items-center justify-between gap-2"
          style={{ borderBlockStart: 'var(--border)', borderBlockEnd: 'var(--border)' }}
        >
          <span className="flex items-center gap-2 font-medium text-[var(--ink)]">
            <span
              className="w-2 h-2 rounded-full bg-[#1e8e3e] inline-block"
              aria-hidden="true"
            />
            <span>{statusText || t('toolShell.statusReady')}</span>
          </span>
          <span className="text-[var(--ink-muted)]">{t('toolShell.statusFooter')}</span>
        </div>

        {/* 3-Step How To Use + 6 Related Tools */}
        <div className="px-4 sm:px-6 py-8 max-w-6xl w-full mx-auto space-y-8">
          <section
            aria-labelledby="how-to-use-heading"
            className="p-6 sm:p-7 jk-surface space-y-5"
          >
            <div>
              <h2 id="how-to-use-heading" className="text-lg font-semibold tracking-tight">
                {t('toolShell.howToUseHeading')} · {meta.name}
              </h2>
              <p className="text-sm text-[var(--ink-muted)] mt-1">{meta.shortDesc}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { num: 1, title: t('toolShell.step1Title'), desc: t('toolShell.step1Desc') },
                { num: 2, title: t('toolShell.step2Title'), desc: t('toolShell.step2Desc') },
                { num: 3, title: t('toolShell.step3Title'), desc: t('toolShell.step3Desc') }
              ].map((step) => (
                <div
                  key={step.title}
                  className="p-4 bg-[var(--bg-subtle)] rounded-2xl space-y-1.5"
                >
                  <h3 className="text-sm font-semibold text-[var(--ink)]">{step.title}</h3>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {related.length > 0 && (
            <section id="related-tools" aria-labelledby="related-tools-heading" className="space-y-4">
              <h2 id="related-tools-heading" className="text-lg font-semibold tracking-tight">
                {t('toolShell.relatedHeading')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {related.map((rel) => {
                  const relCat = getCategoryMeta(rel.category);
                  const relMeta = toolMeta(rel.slug);
                  return (
                    <button
                      key={rel.slug}
                      type="button"
                      onClick={() => onNavigate(`/tools/${rel.slug}/`)}
                      className="p-4 text-start bg-[var(--surface)] jk-tactile rounded-2xl cursor-pointer space-y-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-8 h-8 shrink-0 inline-flex items-center justify-center rounded-xl"
                          style={{
                            backgroundColor: relCat.accentVar,
                            color: '#1f1f1f'
                          }}
                        >
                          <CategoryIcon category={rel.category} className="w-4 h-4" />
                        </span>
                        <span className="font-semibold text-sm truncate">{relMeta.name}</span>
                      </div>
                      <p className="text-xs text-[var(--ink-muted)] line-clamp-2 leading-relaxed">
                        {relMeta.shortDesc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </ToolShellContext.Provider>
  );
}
