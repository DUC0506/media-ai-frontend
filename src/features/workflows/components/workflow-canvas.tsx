'use client';

import * as React from 'react';
import {
  Background,
  BaseEdge,
  Controls,
  EdgeLabelRenderer,
  MiniMap,
  getSmoothStepPath,
  Handle,
  Position,
  ReactFlow,
  useReactFlow,
  type EdgeProps,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  CalendarClock,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { WorkflowNodeType } from '../types/workflow.types';
import type {
  ActionNodeData,
  FlowDirection,
  TriggerNodeData,
  WorkflowFlowEdge,
  WorkflowFlowNode,
} from '../utils/graph-serializer';

const NODE_ICONS: Record<WorkflowNodeType, React.ComponentType<{ className?: string }>> = {
  ANALYZE_BRIEF: Sparkles,
  PLAN_CAMPAIGN: Sparkles,
  GENERATE_CONTENT: FileText,
  GENERATE_VISUAL: ImageIcon,
  QUALITY_CHECK: ShieldCheck,
  HUMAN_APPROVAL: UserCheck,
  ADAPT_CHANNEL: Sparkles,
  PUBLISH: Send,
  GENERATE_REPORT: FileText,
};

function statusBorderClass(status?: string): string {
  switch (status) {
    case 'SUCCEEDED':
      return 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/20';
    case 'RUNNING':
      return 'border-sky-500 bg-sky-50/70 ring-2 ring-sky-400/40 animate-pulse';
    case 'WAITING_APPROVAL':
      return 'border-amber-500 bg-amber-50/70 ring-2 ring-amber-400/30';
    case 'FAILED':
      return 'border-rose-500 bg-rose-50/70';
    default:
      return 'border-[var(--border-subtle)] bg-[var(--bg-surface)]';
  }
}

function TriggerNode({ data, selected }: NodeProps) {
  const t = useTranslations('workflows');
  const d = data as TriggerNodeData;
  const isHoriz = d.direction === 'horizontal';
  const subtitle =
    d.triggerType === 'SCHEDULED'
      ? d.scheduleFreq === 'DAILY'
        ? `${t('create.freqDaily')} · ${d.scheduleHour}:00`
        : `${t('create.freqWeekly')} · ${d.scheduleHour}:00`
      : d.triggerType === 'SEASONAL'
        ? t('recipeSeasonalTitle')
        : t('canvas.manualTrigger');

  return (
    <div
      className={`w-[270px] rounded-[14px] border-2 px-3.5 py-3 shadow-sm transition-all cursor-pointer ${
        selected
          ? 'border-[var(--brand-primary)] ring-2 ring-[var(--brand-primary)]/20'
          : 'border-[var(--brand-accent)]/50'
      } bg-[var(--bg-surface)]`}
    >
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--brand-accent)]/15 text-[var(--brand-accent)]">
          <CalendarClock className="h-4.5 w-4.5" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            {t('canvas.triggerBadge')}
          </p>
          <p className="truncate text-xs font-semibold text-[var(--text-primary)]">{subtitle}</p>
        </div>
      </div>
      <Handle
        type="source"
        position={isHoriz ? Position.Right : Position.Bottom}
        className="!h-2.5 !w-2.5 !bg-[var(--brand-primary)]"
      />
    </div>
  );
}

function ActionNode({ data, selected }: NodeProps) {
  const t = useTranslations('workflows');
  const d = data as ActionNodeData;
  const isHoriz = d.direction === 'horizontal';
  const Icon = NODE_ICONS[d.nodeType] ?? Sparkles;

  return (
    <div
      className={`w-[270px] rounded-[14px] border-2 px-3.5 py-3 shadow-sm transition-all cursor-pointer ${statusBorderClass(
        d.runStatus
      )} ${selected ? 'ring-2 ring-[var(--brand-primary)]/30 border-[var(--brand-primary)]' : ''}`}
    >
      <Handle
        type="target"
        position={isHoriz ? Position.Left : Position.Top}
        className="!h-2.5 !w-2.5 !bg-[var(--border-strong)]"
      />
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--bg-elevated)] text-[var(--text-primary)]">
            <Icon className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
              {t(`nodeTypes.${d.nodeType}`)}
            </p>
            <p className="truncate text-[11px] text-[var(--text-muted)]">
              {d.config?.channel ? `${d.config.channel}` : d.stepKey}
              {d.config?.aspectRatio ? ` · ${d.config.aspectRatio}` : ''}
            </p>
          </div>
        </div>
        {d.runStatus === 'SUCCEEDED' && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
        {d.runStatus === 'FAILED' && <XCircle className="h-4 w-4 shrink-0 text-rose-600" />}
        {d.iterationCount && d.iterationCount > 1 ? (
          <span className="rounded-full bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10px] font-semibold">
            x{d.iterationCount}
          </span>
        ) : null}
      </div>
      <Handle
        type="source"
        position={isHoriz ? Position.Right : Position.Bottom}
        className="!h-2.5 !w-2.5 !bg-[var(--brand-primary)]"
      />
    </div>
  );
}

function QcBranchNode({ data, selected }: NodeProps) {
  const t = useTranslations('workflows');
  const d = data as ActionNodeData;
  const isHoriz = d.direction === 'horizontal';

  return (
    <div
      className={`w-[270px] rounded-[14px] border-2 px-3.5 py-3 shadow-sm transition-all cursor-pointer ${statusBorderClass(
        d.runStatus
      )} ${selected ? 'ring-2 ring-[var(--brand-primary)]/30 border-[var(--brand-primary)]' : ''}`}
    >
      <Handle
        type="target"
        position={isHoriz ? Position.Left : Position.Top}
        className="!h-2.5 !w-2.5 !bg-[var(--border-strong)]"
      />
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-amber-500/15 text-amber-600">
          <ShieldCheck className="h-4.5 w-4.5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
            {t('nodeTypes.QUALITY_CHECK')}
          </p>
          <p className="truncate text-[11px] text-[var(--text-muted)]">
            {t('canvas.qcBranchHint')}
          </p>
        </div>
      </div>
      <Handle
        id="pass"
        type="source"
        position={isHoriz ? Position.Right : Position.Bottom}
        style={isHoriz ? undefined : { left: '35%' }}
        className="!h-2.5 !w-2.5 !bg-emerald-600"
      />
      <Handle
        id="retry"
        type="source"
        position={isHoriz ? Position.Bottom : Position.Right}
        className="!h-2.5 !w-2.5 !bg-orange-500"
      />
    </div>
  );
}

interface InsertEdgeContextValue {
  readOnly: boolean;
  onInsertClick?: (afterStepKey: string | null, beforeStepKey: string | null) => void;
}

const InsertEdgeContext = React.createContext<InsertEdgeContextValue>({ readOnly: false });

function InsertableEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  label,
  data,
}: EdgeProps) {
  const { readOnly, onInsertClick } = React.useContext(InsertEdgeContext);
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const edgeData = (data ?? {}) as { afterStepKey?: string | null; beforeStepKey?: string | null };

  return (
    <>
      <BaseEdge id={id} path={edgePath} style={style} />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
          className="flex items-center gap-1.5"
        >
          {label ? (
            <span className="rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] font-semibold text-emerald-700 shadow-xs">
              {String(label)}
            </span>
          ) : null}
          {!readOnly && onInsertClick ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onInsertClick(edgeData.afterStepKey ?? null, edgeData.beforeStepKey ?? null);
              }}
              className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs hover:bg-[var(--brand-primary)] hover:text-white transition-colors cursor-pointer"
              title="Thêm bước"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

function FitViewOnChange({
  nodeCount,
  direction,
  expanded,
}: {
  nodeCount: number;
  direction: FlowDirection;
  expanded: boolean;
}) {
  const { fitView } = useReactFlow();
  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      void fitView({ padding: 0.22, duration: 200 });
    }, 30);
    return () => window.clearTimeout(timer);
  }, [fitView, nodeCount, direction, expanded]);
  return null;
}

const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
  qcBranch: QcBranchNode,
};

const edgeTypes = {
  insertable: InsertableEdge,
};

interface WorkflowCanvasProps {
  nodes: WorkflowFlowNode[];
  edges: WorkflowFlowEdge[];
  direction?: FlowDirection;
  expanded?: boolean;
  readOnly?: boolean;
  onSelectNode: (nodeId: string) => void;
  onInsertStep?: (afterStepKey: string | null, beforeStepKey: string | null) => void;
}

export function WorkflowCanvas({
  nodes,
  edges,
  direction = 'horizontal',
  expanded = false,
  readOnly = false,
  onSelectNode,
  onInsertStep,
}: WorkflowCanvasProps) {
  return (
    <InsertEdgeContext.Provider value={{ readOnly, onInsertClick: onInsertStep }}>
      <div
        className={`w-full rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden transition-all ${
          expanded ? 'h-[calc(100vh-160px)] min-h-[680px]' : 'h-[620px] lg:h-[680px]'
        }`}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodeClick={(_event, node) => onSelectNode(node.id)}
          fitView
          fitViewOptions={{ padding: 0.22 }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={18} size={1} />
          <Controls showInteractive={false} />
          <MiniMap
            pannable
            zoomable
            className="!rounded-[10px] !border !border-[var(--border-subtle)] !bg-[var(--bg-surface)]/90"
          />
          <FitViewOnChange nodeCount={nodes.length} direction={direction} expanded={expanded} />
        </ReactFlow>
      </div>
    </InsertEdgeContext.Provider>
  );
}
