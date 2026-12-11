'use client';

import * as React from 'react';
import { ChevronDown, ChevronUp, Download, FileText } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  buildSampleBrandGuideTxt,
  buildSampleProductCatalogCsv,
  triggerTextFileDownload,
} from '../lib/brand-brain-schema';

export function SampleDocsHelper({ brandName }: { brandName?: string }) {
  const t = useTranslations('brandBrain.samples');
  const locale = useLocale();
  const [showFormat, setShowFormat] = React.useState(false);

  const handleDownloadCsv = () => {
    const filename = locale === 'en' ? 'sample-product-catalog.csv' : 'mau-bang-san-pham.csv';
    triggerTextFileDownload(filename, buildSampleProductCatalogCsv(locale), 'text/csv;charset=utf-8');
  };

  const handleDownloadTxt = () => {
    const filename = locale === 'en' ? 'sample-brand-guide.txt' : 'mau-ho-so-thuong-hieu.txt';
    triggerTextFileDownload(
      filename,
      buildSampleBrandGuideTxt(locale, brandName),
      'text/plain;charset=utf-8'
    );
  };

  return (
    <div className="space-y-2.5 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-sage)]/50 p-3.5 text-xs">
      <div className="space-y-0.5">
        <p className="font-semibold text-[var(--text-primary)]">{t('title')}</p>
        <p className="text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={handleDownloadCsv}>
          <Download className="mr-1.5 h-3.5 w-3.5" />
          {t('downloadCsvBtn')}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={handleDownloadTxt}>
          <FileText className="mr-1.5 h-3.5 w-3.5" />
          {t('downloadTxtBtn')}
        </Button>
      </div>

      <button
        type="button"
        onClick={() => setShowFormat((prev) => !prev)}
        className="inline-flex items-center gap-1 font-semibold text-[var(--brand-accent-ink)] hover:underline cursor-pointer"
      >
        {showFormat ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        {t('previewToggleBtn')}
      </button>

      {showFormat && (
        <div className="space-y-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[11px]">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="py-1 pr-2 font-semibold">{t('colName')}</th>
                  <th className="py-1 pr-2 font-semibold">{t('colCategory')}</th>
                  <th className="py-1 pr-2 font-semibold">{t('colPrice')}</th>
                  <th className="py-1 font-semibold">{t('colBenefits')}</th>
                </tr>
              </thead>
              <tbody className="text-[var(--text-primary)]">
                <tr className="border-b border-[var(--border-subtle)]/50">
                  <td className="py-1 pr-2">{t('row1Name')}</td>
                  <td className="py-1 pr-2">{t('row1Category')}</td>
                  <td className="py-1 pr-2">350000</td>
                  <td className="py-1">{t('row1Benefits')}</td>
                </tr>
                <tr>
                  <td className="py-1 pr-2">{t('row2Name')}</td>
                  <td className="py-1 pr-2">{t('row2Category')}</td>
                  <td className="py-1 pr-2">540000</td>
                  <td className="py-1">{t('row2Benefits')}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">{t('pdfTip')}</p>
        </div>
      )}
    </div>
  );
}
