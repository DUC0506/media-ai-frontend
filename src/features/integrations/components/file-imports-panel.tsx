'use client';

import * as React from 'react';
import { FileUp } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useFileImports, useUploadFileImport } from '../hooks/use-integrations';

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
  const [importType, setImportType] = React.useState('PERFORMANCE_CSV');

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    await uploadMutation.mutateAsync({
      file,
      importType,
      workspaceId,
      brandId,
    });
    setFile(null);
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

      <CardContent className="space-y-4">
        <form
          onSubmit={(e) => void handleUpload(e)}
          className="grid gap-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 sm:grid-cols-3"
        >
          <Input
            type="file"
            aria-label={t('fileLabel')}
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="h-10 text-xs"
          />

          <select
            value={importType}
            onChange={(e) => setImportType(e.target.value)}
            aria-label={t('typeLabel')}
            className="h-10 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
          >
            <option value="PERFORMANCE_CSV">PERFORMANCE_CSV</option>
            <option value="PRODUCT_CATALOG">PRODUCT_CATALOG</option>
            <option value="VOC_FEEDBACK">VOC_FEEDBACK</option>
            <option value="CUSTOM">CUSTOM</option>
          </select>

          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!file || uploadMutation.isPending}
          >
            {t('uploadBtn')}
          </Button>
        </form>

        {imports.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">{t('empty')}</p>
        ) : (
          <div className="space-y-2">
            {imports.map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[var(--text-primary)]">
                    {rec.originalFilename}
                  </p>
                  <p className="font-mono text-[11px] text-[var(--text-muted)]">
                    {rec.importType} · {Math.max(1, Math.round(rec.sizeBytes / 1024))} KB
                  </p>
                </div>
                <Badge variant={rec.status === 'PROCESSED' ? 'mint' : 'apricot'}>
                  {rec.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
