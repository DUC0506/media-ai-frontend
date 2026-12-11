'use client';

import * as React from 'react';
import {
  BarChart3,
  FileSpreadsheet,
  FileUp,
  MessageSquareText,
  ShoppingBag,
  UploadCloud,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatFileSize } from '@/lib/utils';
import { useFileImports, useUploadFileImport } from '../hooks/use-integrations';

type ImportTypeCode = 'PERFORMANCE_CSV' | 'PRODUCT_CATALOG' | 'VOC_FEEDBACK' | 'CUSTOM';

const IMPORT_OPTIONS: Array<{
  code: ImportTypeCode;
  key: 'performance' | 'catalog' | 'voc' | 'custom';
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { code: 'PERFORMANCE_CSV', key: 'performance', icon: BarChart3 },
  { code: 'PRODUCT_CATALOG', key: 'catalog', icon: ShoppingBag },
  { code: 'VOC_FEEDBACK', key: 'voc', icon: MessageSquareText },
  { code: 'CUSTOM', key: 'custom', icon: FileSpreadsheet },
];

export function FileImportsPanel({
  orgId,
  workspaceId,
  brandId,
}: {
  orgId: string;
  workspaceId: string | null;
  brandId: string | null;
}) {
  const t = useTranslations('integrations.imports');
  const importsQuery = useFileImports(orgId);
  const uploadMutation = useUploadFileImport(orgId);

  const [file, setFile] = React.useState<File | null>(null);
  const [importType, setImportType] = React.useState<ImportTypeCode>('PERFORMANCE_CSV');
  const [isDragging, setIsDragging] = React.useState(false);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    try {
      await uploadMutation.mutateAsync({
        file,
        importType,
        workspaceId,
        brandId,
      });
      setFile(null);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0] ?? null;
    if (dropped) {
      setFile(dropped);
    }
  };

  const imports = importsQuery.data?.content ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <FileUp className="h-4 w-4 text-[var(--brand-accent)]" />
          {t('title')}
        </CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <form onSubmit={(e) => void handleUpload(e)} className="space-y-4">
          {/* Visual 4-Card Data Type Selector */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--text-primary)]">{t('typeLabel')}</p>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {IMPORT_OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = importType === option.code;
                return (
                  <button
                    key={option.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setImportType(option.code)}
                    className={`flex flex-col items-start gap-1.5 rounded-[14px] border p-3 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[var(--brand-primary)] bg-[var(--bg-surface)] shadow-xs'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-[10px] ${
                        active
                          ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {t(`types.${option.key}.title`)}
                    </span>
                    <span className="text-[11px] leading-snug text-[var(--text-muted)]">
                      {t(`types.${option.key}.desc`)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Drag-and-Drop / Click Upload Box */}
          <div className="space-y-2">
            <label
              htmlFor="channel-file-import-input"
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-[16px] border border-dashed p-6 text-center transition-colors ${
                isDragging
                  ? 'border-[var(--brand-accent)] bg-[var(--brand-accent-soft)]/35'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-elevated)]/60'
              }`}
            >
              <UploadCloud className="mb-2 h-6 w-6 text-[var(--brand-accent)]" />
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                {t('fileLabel')}
              </span>
              <span className="mt-1 text-[11px] text-[var(--text-muted)]">
                {t('dropzoneHint')}
              </span>
              <input
                id="channel-file-import-input"
                type="file"
                accept=".csv,.xlsx,.xls,.json,.pdf"
                aria-label={t('fileLabel')}
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>

            {file && (
              <div className="flex items-center justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/35 px-3 py-2 text-xs">
                <div className="min-w-0">
                  <span className="font-semibold text-[var(--text-primary)]">{file.name}</span>{' '}
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    ({formatFileSize(file.size)})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  aria-label={t('clearFile')}
                  className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!file || uploadMutation.isPending}
          >
            {t('uploadBtn')}
          </Button>
        </form>

        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
          <p className="text-xs font-semibold text-[var(--text-primary)]">{t('historyTitle')}</p>
          {imports.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">{t('empty')}</p>
          ) : (
            <div className="space-y-2">
              {imports.map((rec) => {
                const matchedOption = IMPORT_OPTIONS.find((opt) => opt.code === rec.importType);
                return (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[var(--text-primary)]">
                        {rec.originalFilename}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                        {matchedOption ? t(`types.${matchedOption.key}.title`) : rec.importType}{' '}
                        <span className="font-mono">· {formatFileSize(rec.sizeBytes)}</span>
                      </p>
                    </div>
                    <Badge variant={rec.status === 'PROCESSED' ? 'mint' : 'apricot'}>
                      {rec.status === 'PROCESSED' ? t('statusProcessed') : rec.status}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
