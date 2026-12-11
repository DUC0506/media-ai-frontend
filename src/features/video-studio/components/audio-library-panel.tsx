'use client';

import * as React from 'react';
import { Check, Music2, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { LicensedAudioTrack, RegisterAudioTrackRequest } from '../types/video-studio.types';

interface AudioLibraryPanelProps {
  tracks: LicensedAudioTrack[];
  selectedTrackId: string | null;
  onSelectTrack: (trackId: string | null) => void;
  onRegisterTrack: (payload: RegisterAudioTrackRequest) => Promise<unknown>;
  isRegistering: boolean;
}

export function AudioLibraryPanel({
  tracks,
  selectedTrackId,
  onSelectTrack,
  onRegisterTrack,
  isRegistering,
}: AudioLibraryPanelProps) {
  const t = useTranslations('videoStudio.audio');
  const [showForm, setShowForm] = React.useState(false);
  const [title, setTitle] = React.useState('');
  const [durationSeconds, setDurationSeconds] = React.useState(15);
  const [licenseType, setLicenseType] = React.useState('ROYALTY_FREE');
  const [licenseProvider, setLicenseProvider] = React.useState('');
  const [licenseReference, setLicenseReference] = React.useState('');
  const [storageKey, setStorageKey] = React.useState('');
  const [moodTagsInput, setMoodTagsInput] = React.useState('upbeat, vietnamese');
  const [commercialUseAllowed, setCommercialUseAllowed] = React.useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await onRegisterTrack({
        title: title.trim(),
        durationSeconds: Math.max(1, durationSeconds),
        licenseType: licenseType.trim() || undefined,
        licenseProvider: licenseProvider.trim() || undefined,
        licenseReference: licenseReference.trim() || undefined,
        storageKey: storageKey.trim() || undefined,
        commercialUseAllowed,
        territories: ['VN'],
        moodTags: moodTagsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setTitle('');
      setShowForm(false);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Music2 className="h-4 w-4 text-[var(--brand-accent)]" />
            <CardTitle className="text-base">{t('title')}</CardTitle>
          </div>
          <Button
            type="button"
            variant="soft"
            size="sm"
            onClick={() => setShowForm((prev) => !prev)}
          >
            <Plus className="mr-1 h-3.5 w-3.5" />
            {t('registerBtn')}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {showForm && (
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-2.5 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
          >
            <div className="space-y-1">
              <label htmlFor="audio-title" className="text-xs font-medium text-[var(--text-primary)]">
                {t('trackTitleLabel')}
              </label>
              <Input
                id="audio-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label htmlFor="audio-duration" className="text-xs font-medium text-[var(--text-primary)]">
                  {t('durationLabel')}
                </label>
                <Input
                  id="audio-duration"
                  type="number"
                  min={1}
                  max={300}
                  value={durationSeconds}
                  onChange={(e) => setDurationSeconds(Number(e.target.value) || 15)}
                  className="h-9 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="audio-license-type" className="text-xs font-medium text-[var(--text-primary)]">
                  {t('licenseTypeLabel')}
                </label>
                <Input
                  id="audio-license-type"
                  value={licenseType}
                  onChange={(e) => setLicenseType(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Input
                value={licenseProvider}
                onChange={(e) => setLicenseProvider(e.target.value)}
                placeholder={t('providerPlaceholder')}
                className="h-9 text-xs"
              />
              <Input
                value={licenseReference}
                onChange={(e) => setLicenseReference(e.target.value)}
                placeholder={t('referencePlaceholder')}
                className="h-9 text-xs"
              />
            </div>

            <Input
              value={storageKey}
              onChange={(e) => setStorageKey(e.target.value)}
              placeholder={t('storageKeyPlaceholder')}
              className="h-9 text-xs"
            />
            <Input
              value={moodTagsInput}
              onChange={(e) => setMoodTagsInput(e.target.value)}
              placeholder={t('moodTagsPlaceholder')}
              className="h-9 text-xs"
            />

            <label className="flex items-center gap-2 text-xs text-[var(--text-body)]">
              <input
                type="checkbox"
                checked={commercialUseAllowed}
                onChange={(e) => setCommercialUseAllowed(e.target.checked)}
              />
              <span>{t('commercialAllowed')}</span>
            </label>

            <Button type="submit" variant="primary" size="sm" disabled={isRegistering}>
              {t('saveTrackBtn')}
            </Button>
          </form>
        )}

        {tracks.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">{t('empty')}</p>
        ) : (
          <div className="space-y-2">
            {tracks.map((track) => {
              const isSelected = selectedTrackId === track.id;
              return (
                <div
                  key={track.id}
                  className={`flex items-center justify-between gap-2 rounded-[12px] border p-2.5 text-xs ${
                    isSelected
                      ? 'border-[var(--brand-accent)] bg-[var(--brand-accent-soft)]/30'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate font-semibold text-[var(--text-primary)]">
                        {track.title}
                      </span>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {track.durationSeconds}s
                      </Badge>
                      {track.commercialUseAllowed && (
                        <Badge variant="mint" className="text-[10px]">
                          {t('commercialBadge')}
                        </Badge>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-[var(--text-muted)]">
                      {[track.licenseProvider, track.licenseType, ...track.moodTags]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant={isSelected ? 'primary' : 'soft'}
                    size="sm"
                    onClick={() => onSelectTrack(isSelected ? null : track.id)}
                  >
                    {isSelected && <Check className="mr-1 h-3.5 w-3.5" />}
                    {isSelected ? t('selectedBtn') : t('selectBtn')}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
