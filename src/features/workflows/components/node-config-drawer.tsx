'use client';

import * as React from 'react';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { humanizeWorkflowTrigger } from '@/lib/i18n/human-labels';
import type {
  WorkflowGraphJson,
  WorkflowNodeConfig,
  WorkflowNodeSchema,
  WorkflowTriggerType,
} from '../types/workflow.types';

export interface DrawerCampaignOption {
  id: string;
  name: string;
}

export interface DrawerConnectionOption {
  id: string;
  displayName: string;
  connectorCode: string;
  status: string;
}

interface NodeConfigDrawerProps {
  selectedNodeId: string;
  triggerType: WorkflowTriggerType;
  scheduleFreq: 'DAILY' | 'WEEKLY';
  scheduleDay: string;
  scheduleHour: string;
  cronOverride: string;
  graph: WorkflowGraphJson;
  jsonOverride: string;
  advancedMode: boolean;
  campaigns?: DrawerCampaignOption[];
  connections?: DrawerConnectionOption[];
  onChangeTriggerType: (val: WorkflowTriggerType) => void;
  onChangeScheduleFreq: (val: 'DAILY' | 'WEEKLY') => void;
  onChangeScheduleDay: (val: string) => void;
  onChangeScheduleHour: (val: string) => void;
  onChangeCronOverride: (val: string) => void;
  onChangeNodeConfig: (stepKey: string, nextConfig: WorkflowNodeConfig, maxLoopIterations?: number) => void;
  onRemoveNode: (stepKey: string) => void;
  onChangeJsonOverride: (val: string) => void;
}

export function NodeConfigDrawer({
  selectedNodeId,
  triggerType,
  scheduleFreq,
  scheduleDay,
  scheduleHour,
  cronOverride,
  graph,
  jsonOverride,
  advancedMode,
  campaigns = [],
  connections = [],
  onChangeTriggerType,
  onChangeScheduleFreq,
  onChangeScheduleDay,
  onChangeScheduleHour,
  onChangeCronOverride,
  onChangeNodeConfig,
  onRemoveNode,
  onChangeJsonOverride,
}: NodeConfigDrawerProps) {
  const t = useTranslations('workflows');
  const locale = useLocale();
  const [showTech, setShowTech] = React.useState(false);

  const selectedNode: WorkflowNodeSchema | undefined =
    selectedNodeId !== '__trigger__' ? graph.nodes[selectedNodeId] : undefined;
  const cfg = selectedNode?.config ?? {};
  const canDelete = Object.keys(graph.nodes).length > 1;
  const activeConnections = connections.filter((c) => c.status !== 'REVOKED');

  return (
    <Card className="h-fit">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">
          {selectedNodeId === '__trigger__'
            ? t('drawer.triggerTitle')
            : selectedNode
              ? t(`nodeTypes.${selectedNode.nodeType}`)
              : t('drawer.selectNodeTitle')}
        </CardTitle>
        <CardDescription className="text-xs">
          {selectedNodeId === '__trigger__'
            ? t('drawer.triggerDesc')
            : t('drawer.nodeDesc')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3.5 text-xs">
        {selectedNodeId === '__trigger__' ? (
          <>
            <div className="space-y-1">
              <label className="font-medium text-[var(--text-primary)]">
                {t('create.triggerLabel')}
              </label>
              <select
                aria-label={t('create.triggerLabel')}
                value={triggerType}
                onChange={(e) => onChangeTriggerType(e.target.value as WorkflowTriggerType)}
                className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
              >
                <option value="MANUAL">{humanizeWorkflowTrigger('MANUAL', locale)}</option>
                <option value="SCHEDULED">{humanizeWorkflowTrigger('SCHEDULED', locale)}</option>
                <option value="SEASONAL">{humanizeWorkflowTrigger('SEASONAL', locale)}</option>
                <option value="COMMERCE_EVENT">{humanizeWorkflowTrigger('COMMERCE_EVENT', locale)}</option>
              </select>
            </div>

            {triggerType === 'SCHEDULED' && (
              <div className="space-y-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <p className="font-semibold text-[var(--text-primary)]">{t('create.scheduleLabel')}</p>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label={t('create.freqLabel')}
                    value={scheduleFreq}
                    onChange={(e) => onChangeScheduleFreq(e.target.value as 'DAILY' | 'WEEKLY')}
                    className="h-8 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs"
                  >
                    <option value="WEEKLY">{t('create.freqWeekly')}</option>
                    <option value="DAILY">{t('create.freqDaily')}</option>
                  </select>
                  {scheduleFreq === 'WEEKLY' && (
                    <select
                      aria-label={t('create.dayLabel')}
                      value={scheduleDay}
                      onChange={(e) => onChangeScheduleDay(e.target.value)}
                      className="h-8 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs"
                    >
                      <option value="1">{locale === 'en' ? 'Mon' : 'Thứ 2'}</option>
                      <option value="2">{locale === 'en' ? 'Tue' : 'Thứ 3'}</option>
                      <option value="3">{locale === 'en' ? 'Wed' : 'Thứ 4'}</option>
                      <option value="4">{locale === 'en' ? 'Thu' : 'Thứ 5'}</option>
                      <option value="5">{locale === 'en' ? 'Fri' : 'Thứ 6'}</option>
                      <option value="6">{locale === 'en' ? 'Sat' : 'Thứ 7'}</option>
                      <option value="0">{locale === 'en' ? 'Sun' : 'Chủ nhật'}</option>
                    </select>
                  )}
                  <select
                    aria-label={t('create.timeLabel')}
                    value={scheduleHour}
                    onChange={(e) => onChangeScheduleHour(e.target.value)}
                    className="h-8 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs col-span-2"
                  >
                    {['6', '7', '8', '9', '10', '12', '14', '18', '20'].map((h) => (
                      <option key={h} value={h}>
                        {h.padStart(2, '0')}:00
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </>
        ) : selectedNode ? (
          <>
            {(selectedNode.nodeType === 'GENERATE_CONTENT' ||
              selectedNode.nodeType === 'GENERATE_VISUAL') && (
              <div className="space-y-1">
                <label className="font-medium text-[var(--text-primary)]">
                  {t('drawer.campaignLabel')}
                </label>
                <select
                  aria-label={t('drawer.campaignLabel')}
                  value={cfg.campaignId ?? ''}
                  onChange={(e) =>
                    onChangeNodeConfig(
                      selectedNodeId,
                      { ...cfg, campaignId: e.target.value || undefined },
                      selectedNode.maxLoopIterations
                    )
                  }
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                >
                  <option value="">{t('drawer.campaignAutoOption')}</option>
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {campaigns.length === 0 && (
                  <p className="text-[11px] text-amber-700">
                    {t('drawer.noCampaignsHint')}{' '}
                    <Link href="/campaigns" className="underline font-semibold">
                      {t('drawer.createCampaignLink')}
                    </Link>
                  </p>
                )}
              </div>
            )}

            {(selectedNode.nodeType === 'GENERATE_CONTENT' || selectedNode.nodeType === 'PUBLISH') && (
              <div className="space-y-1">
                <label className="font-medium text-[var(--text-primary)]">{t('drawer.channelLabel')}</label>
                <select
                  value={cfg.channel ?? 'FACEBOOK'}
                  onChange={(e) =>
                    onChangeNodeConfig(selectedNodeId, { ...cfg, channel: e.target.value }, selectedNode.maxLoopIterations)
                  }
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                >
                  <option value="FACEBOOK">Facebook</option>
                  <option value="ZALO">Zalo OA</option>
                  <option value="TIKTOK">TikTok</option>
                  <option value="INSTAGRAM">Instagram</option>
                </select>
              </div>
            )}

            {selectedNode.nodeType === 'GENERATE_CONTENT' && (
              <>
                <div className="space-y-1">
                  <label className="font-medium text-[var(--text-primary)]">{t('drawer.formatLabel')}</label>
                  <select
                    value={cfg.formatType ?? 'CAPTION'}
                    onChange={(e) =>
                      onChangeNodeConfig(selectedNodeId, { ...cfg, formatType: e.target.value }, selectedNode.maxLoopIterations)
                    }
                    className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                  >
                    <option value="CAPTION">Caption</option>
                    <option value="STORYTELLING">Storytelling</option>
                    <option value="AD_COPY">Ad Copy</option>
                    <option value="VIDEO_SCRIPT">Video Script</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-medium text-[var(--text-primary)]">{t('drawer.topicPromptLabel')}</label>
                  <textarea
                    rows={3}
                    value={cfg.topicPrompt ?? ''}
                    onChange={(e) =>
                      onChangeNodeConfig(selectedNodeId, { ...cfg, topicPrompt: e.target.value }, selectedNode.maxLoopIterations)
                    }
                    placeholder={t('drawer.topicPromptPlaceholder')}
                    className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs"
                  />
                </div>
              </>
            )}

            {selectedNode.nodeType === 'GENERATE_VISUAL' && (
              <>
                <div className="space-y-1">
                  <label className="font-medium text-[var(--text-primary)]">{t('drawer.aspectRatioLabel')}</label>
                  <select
                    value={cfg.aspectRatio ?? '4:5'}
                    onChange={(e) =>
                      onChangeNodeConfig(selectedNodeId, { ...cfg, aspectRatio: e.target.value }, selectedNode.maxLoopIterations)
                    }
                    className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                  >
                    <option value="1:1">1:1 (Vuông)</option>
                    <option value="4:5">4:5 (Facebook / IG Feed)</option>
                    <option value="9:16">9:16 (Story / Reels / TikTok)</option>
                    <option value="16:9">16:9 (Banner / YouTube)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-medium text-[var(--text-primary)]">{t('drawer.visualPromptLabel')}</label>
                  <textarea
                    rows={3}
                    value={cfg.prompt ?? ''}
                    onChange={(e) =>
                      onChangeNodeConfig(selectedNodeId, { ...cfg, prompt: e.target.value }, selectedNode.maxLoopIterations)
                    }
                    placeholder={t('drawer.visualPromptPlaceholder')}
                    className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs"
                  />
                </div>
              </>
            )}

            {selectedNode.nodeType === 'QUALITY_CHECK' && (
              <div className="space-y-1">
                <label className="font-medium text-[var(--text-primary)]">{t('drawer.maxLoopLabel')}</label>
                <select
                  value={String(selectedNode.maxLoopIterations ?? 3)}
                  onChange={(e) => onChangeNodeConfig(selectedNodeId, cfg, Number(e.target.value))}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                >
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </select>
              </div>
            )}

            {selectedNode.nodeType === 'PUBLISH' && (
              <div className="space-y-1.5">
                <label className="font-medium text-[var(--text-primary)]">
                  {t('drawer.connectionLabel')}
                </label>
                <select
                  aria-label={t('drawer.connectionLabel')}
                  value={cfg.connectionId ?? ''}
                  onChange={(e) =>
                    onChangeNodeConfig(
                      selectedNodeId,
                      { ...cfg, connectionId: e.target.value || undefined },
                      selectedNode.maxLoopIterations
                    )
                  }
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                >
                  <option value="">{t('drawer.connectionPlaceholder')}</option>
                  {activeConnections.map((conn) => (
                    <option key={conn.id} value={conn.id}>
                      {conn.displayName} ({conn.connectorCode})
                    </option>
                  ))}
                </select>
                {activeConnections.length === 0 && (
                  <p className="text-[11px] text-amber-700">
                    {t('drawer.noConnectionsHint')}{' '}
                    <Link href="/channels" className="underline font-semibold">
                      {t('drawer.connectChannelLink')}
                    </Link>
                  </p>
                )}
                {advancedMode && (
                  <Input
                    value={cfg.connectionId ?? ''}
                    onChange={(e) =>
                      onChangeNodeConfig(selectedNodeId, { ...cfg, connectionId: e.target.value }, selectedNode.maxLoopIterations)
                    }
                    placeholder="connectionId..."
                    className="h-8 text-[11px] font-mono"
                  />
                )}
              </div>
            )}

            {canDelete && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onRemoveNode(selectedNodeId)}
                className="w-full text-rose-600 hover:text-rose-700"
              >
                <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                {t('drawer.removeStepBtn')}
              </Button>
            )}
          </>
        ) : null}

        {advancedMode && (
          <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
            <button
              type="button"
              onClick={() => setShowTech((v) => !v)}
              className="text-[11px] font-medium text-[var(--brand-accent)] underline cursor-pointer"
            >
              {t('create.advancedTechToggle')}
            </button>
            {showTech && (
              <div className="space-y-2">
                {triggerType === 'SCHEDULED' && (
                  <Input
                    value={cronOverride}
                    onChange={(e) => onChangeCronOverride(e.target.value)}
                    placeholder={t('create.cronPlaceholder')}
                    className="h-8 font-mono text-[11px]"
                  />
                )}
                <textarea
                  rows={6}
                  value={jsonOverride}
                  onChange={(e) => onChangeJsonOverride(e.target.value)}
                  className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 font-mono text-[11px]"
                />
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
