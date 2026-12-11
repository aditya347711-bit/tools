import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, FileUp, Sparkles, X } from 'lucide-react';
import type { FileDetectionResult } from '../../types/tool';
import { useT } from '../../i18n';
import {
  detectFileType,
  matchToolsForFile,
  setPendingHandoff
} from '../../state/file-handoff';
import { getAllTools, getCategoryMeta } from '../../tools/registry';

export interface UniversalFileDialogProps {
  open: boolean;
  file: File | null;
  source: 'drop' | 'pick' | 'paste';
  notice?: string | null;
  onClose: () => void;
  onSelectFile: (file: File, source: 'drop' | 'pick' | 'paste') => void;
  onNavigate: (canonicalPath: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function UniversalFileDialog({
  open,
  file,
  source,
  notice,
  onClose,
  onSelectFile,
  onNavigate
}: UniversalFileDialogProps) {
  const { t, toolMeta } = useT();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [detected, setDetected] = useState<FileDetectionResult | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    let active = true;
    if (!file) {
      setDetected(null);
      return;
    }
    detectFileType(file).then((res) => {
      if (active) setDetected(res);
    });
    return () => {
      active = false;
    };
  }, [file]);

  const suggestions = useMemo(() => {
    if (!detected) return [];
    return matchToolsForFile(detected, getAllTools());
  }, [detected]);

  const handleOpenInTool = (slug: string) => {
    if (file && detected) {
      setPendingHandoff({
        file,
        source,
        detected,
        targetSlug: slug
      });
    }
    onClose();
    onNavigate(`/tools/${slug}/`);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={t('dialogs.universalFile.title')}
      className="jk-dialog"
      {...({ closedby: 'any' } as Record<string, string>)}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="flex flex-col max-h-[82vh]">
        <div
          className="flex items-center justify-between gap-3 px-6 py-4 bg-[var(--bg-subtle)]"
          style={{ borderBlockEnd: 'var(--border)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--primary-container)',
                color: 'var(--primary)'
              }}
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-semibold tracking-tight truncate">
                {t('dialogs.universalFile.title')}
              </h2>
              <p className="text-xs text-[var(--ink-muted)] truncate">
                {t('dialogs.universalFile.subtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close file router"
            className="p-2 rounded-full hover:bg-[var(--surface-hover)] text-[var(--ink-muted)] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto jk-scroll-area">
          {notice && (
            <div className="px-4 py-2.5 text-xs font-medium bg-[var(--bg-subtle)] rounded-xl border border-[var(--border-color)]">
              {notice}
            </div>
          )}

          <input
            ref={inputRef}
            type="file"
            className="sr-only"
            onChange={(e) => {
              const picked = e.target.files?.[0];
              if (picked) onSelectFile(picked, 'pick');
              e.target.value = '';
            }}
          />

          {!file || !detected ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) onSelectFile(dropped, 'drop');
              }}
              className="p-8 text-center space-y-3 jk-dropzone-striped"
            >
              <FileUp className="w-8 h-8 mx-auto text-[var(--primary)]" aria-hidden="true" />
              <p className="text-sm font-medium text-[var(--ink-muted)]">
                {t('dialogs.universalFile.dropPrompt')}
              </p>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="px-5 py-2 text-xs g-btn-primary"
              >
                {t('home.chooseFile')}
              </button>
            </div>
          ) : (
            <>
              <div className="p-4 bg-[var(--bg-subtle)] rounded-2xl flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 space-y-1.5">
                  <div className="font-semibold text-sm truncate">{file.name}</div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
                    <span className="jk-pill jk-pill-yellow">
                      {detected.kind.toUpperCase()} · {detected.confidence}
                    </span>
                    <span>{formatBytes(file.size)}</span>
                    <span className="font-mono-jk">{detected.mime}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="px-3.5 py-1.5 text-xs g-btn-outlined"
                >
                  {t('dialogs.universalFile.chooseAnother')}
                </button>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  {t('dialogs.universalFile.suggestedTools')}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {suggestions.map((item) => {
                    const catMeta = getCategoryMeta(item.category as never);
                    const meta = toolMeta(item.slug);
                    return (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => handleOpenInTool(item.slug)}
                        className="flex items-center justify-between gap-2 p-3.5 text-start bg-[var(--surface)] jk-tactile rounded-2xl cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: catMeta.accent }}
                            />
                            <span className="text-sm font-semibold truncate">
                              {meta.name}
                            </span>
                          </div>
                          <div className="text-xs text-[var(--ink-muted)] truncate mt-0.5">
                            {item.reason}
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
