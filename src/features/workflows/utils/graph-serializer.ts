import type { Edge, Node } from '@xyflow/react';
import type {
  WorkflowGraphJson,
  WorkflowNodeConfig,
  WorkflowNodeSchema,
  WorkflowNodeType,
  WorkflowStepRunView,
  WorkflowTriggerType,
} from '../types/workflow.types';

export type FlowDirection = 'horizontal' | 'vertical';

export interface TriggerNodeData extends Record<string, unknown> {
  kind: 'trigger';
  direction: FlowDirection;
  triggerType: WorkflowTriggerType;
  scheduleFreq: 'DAILY' | 'WEEKLY';
  scheduleDay: string;
  scheduleHour: string;
  cronExpression?: string;
}

export interface ActionNodeData extends Record<string, unknown> {
  kind: 'action';
  direction: FlowDirection;
  stepKey: string;
  nodeType: WorkflowNodeType;
  config: WorkflowNodeConfig;
  maxLoopIterations?: number;
  runStatus?: string;
  iterationCount?: number;
}

export type WorkflowFlowNode = Node<TriggerNodeData | ActionNodeData>;
export type WorkflowFlowEdge = Edge;

export interface WorkflowRecipeTemplate {
  id: 'weekly' | 'seasonal' | 'selfReview' | 'quick';
  triggerType: WorkflowTriggerType;
  scheduleFreq: 'DAILY' | 'WEEKLY';
  scheduleDay: string;
  scheduleHour: string;
  graph: WorkflowGraphJson;
}

export const WORKFLOW_RECIPES: WorkflowRecipeTemplate[] = [
  {
    id: 'weekly',
    triggerType: 'SCHEDULED',
    scheduleFreq: 'WEEKLY',
    scheduleDay: '1',
    scheduleHour: '8',
    graph: {
      startStepKey: 'content_1',
      nodes: {
        content_1: {
          nodeType: 'GENERATE_CONTENT',
          maxLoopIterations: 3,
          config: { channel: 'FACEBOOK', formatType: 'CAPTION', tone: 'FRIENDLY' },
          nextStepKey: 'visual_1',
        },
        visual_1: {
          nodeType: 'GENERATE_VISUAL',
          config: { aspectRatio: '4:5', formatType: 'SOCIAL_POST_IMAGE' },
          nextStepKey: 'qc_1',
        },
        qc_1: {
          nodeType: 'QUALITY_CHECK',
          maxLoopIterations: 3,
          config: { executionMode: 'DETERMINISTIC_ONLY' },
          branches: [
            {
              condition: {
                op: 'IN',
                field: 'lastStepOutput.qcStatus',
                values: ['PASSED', 'PASSED_WITH_WARNINGS'],
              },
              targetStepKey: 'approve_1',
            },
          ],
          defaultNextStepKey: 'content_1',
        },
        approve_1: {
          nodeType: 'HUMAN_APPROVAL',
          config: { notifyChannels: ['TELEGRAM'] },
        },
      },
    },
  },
  {
    id: 'seasonal',
    triggerType: 'SEASONAL',
    scheduleFreq: 'WEEKLY',
    scheduleDay: '1',
    scheduleHour: '8',
    graph: {
      startStepKey: 'content_1',
      nodes: {
        content_1: {
          nodeType: 'GENERATE_CONTENT',
          config: {
            channel: 'FACEBOOK',
            formatType: 'STORYTELLING',
            topicPrompt: 'Chiến dịch ưu đãi dịp lễ lớn Việt Nam',
          },
          nextStepKey: 'visual_1',
        },
        visual_1: {
          nodeType: 'GENERATE_VISUAL',
          config: { aspectRatio: '1:1', formatType: 'BANNER_THUMBNAIL' },
          nextStepKey: 'approve_1',
        },
        approve_1: {
          nodeType: 'HUMAN_APPROVAL',
          config: { notifyChannels: ['TELEGRAM', 'ZALO_OA'] },
          nextStepKey: 'publish_1',
        },
        publish_1: {
          nodeType: 'PUBLISH',
          config: { channel: 'FACEBOOK', delayMinutes: 0 },
        },
      },
    },
  },
  {
    id: 'selfReview',
    triggerType: 'MANUAL',
    scheduleFreq: 'WEEKLY',
    scheduleDay: '1',
    scheduleHour: '8',
    graph: {
      startStepKey: 'content_1',
      nodes: {
        content_1: {
          nodeType: 'GENERATE_CONTENT',
          maxLoopIterations: 3,
          config: { channel: 'FACEBOOK', formatType: 'CAPTION' },
          nextStepKey: 'qc_1',
        },
        qc_1: {
          nodeType: 'QUALITY_CHECK',
          maxLoopIterations: 3,
          config: { executionMode: 'DETERMINISTIC_ONLY' },
          branches: [
            {
              condition: {
                op: 'IN',
                field: 'lastStepOutput.qcStatus',
                values: ['PASSED', 'PASSED_WITH_WARNINGS'],
              },
              targetStepKey: 'approve_1',
            },
          ],
          defaultNextStepKey: 'content_1',
        },
        approve_1: {
          nodeType: 'HUMAN_APPROVAL',
          config: { notifyChannels: ['TELEGRAM'] },
        },
      },
    },
  },
  {
    id: 'quick',
    triggerType: 'MANUAL',
    scheduleFreq: 'DAILY',
    scheduleDay: '1',
    scheduleHour: '8',
    graph: {
      startStepKey: 'content_1',
      nodes: {
        content_1: {
          nodeType: 'GENERATE_CONTENT',
          config: { channel: 'FACEBOOK', formatType: 'CAPTION' },
          nextStepKey: 'qc_1',
        },
        qc_1: {
          nodeType: 'QUALITY_CHECK',
          config: { executionMode: 'DETERMINISTIC_ONLY' },
        },
      },
    },
  },
];

export function buildCronExpression(
  freq: 'DAILY' | 'WEEKLY',
  dayOfWeek: string,
  hour: string
): string {
  const h = Number.isFinite(Number(hour)) ? Number(hour) : 8;
  return freq === 'DAILY' ? `0 ${h} * * *` : `0 ${h} * * ${dayOfWeek}`;
}

export function parseWorkflowGraph(rawJson: string | null | undefined): WorkflowGraphJson {
  if (!rawJson) {
    return WORKFLOW_RECIPES[0].graph;
  }
  try {
    const parsed = JSON.parse(rawJson) as Partial<WorkflowGraphJson>;
    if (parsed && typeof parsed.startStepKey === 'string' && parsed.nodes && typeof parsed.nodes === 'object') {
      return {
        startStepKey: parsed.startStepKey,
        nodes: parsed.nodes,
      };
    }
  } catch {
    // Fall back to default recipe
  }
  return WORKFLOW_RECIPES[0].graph;
}

export function serializeWorkflowGraph(graph: WorkflowGraphJson): string {
  return JSON.stringify(graph);
}

/**
 * Deterministic auto-layout for React Flow (horizontal n8n-style or vertical).
 */
export function graphToReactFlow(
  graph: WorkflowGraphJson,
  triggerMeta: {
    triggerType: WorkflowTriggerType;
    scheduleFreq: 'DAILY' | 'WEEKLY';
    scheduleDay: string;
    scheduleHour: string;
    cronExpression?: string;
  },
  stepRuns: WorkflowStepRunView[] = [],
  direction: FlowDirection = 'horizontal'
): { nodes: WorkflowFlowNode[]; edges: WorkflowFlowEdge[] } {
  const latestByStep = new Map<string, WorkflowStepRunView>();
  const countByStep = new Map<string, number>();
  for (const s of stepRuns) {
    latestByStep.set(s.stepKey, s);
    countByStep.set(s.stepKey, (countByStep.get(s.stepKey) ?? 0) + 1);
  }

  const orderedKeys: string[] = [];
  const visited = new Set<string>();
  let cursor: string | undefined = graph.startStepKey;

  while (cursor && graph.nodes[cursor] && !visited.has(cursor)) {
    visited.add(cursor);
    orderedKeys.push(cursor);
    const node: WorkflowNodeSchema = graph.nodes[cursor];
    const branchTarget = node.branches?.[0]?.targetStepKey;
    cursor = node.nextStepKey || branchTarget || node.defaultNextStepKey;
  }

  // Include any unvisited nodes at the end
  for (const key of Object.keys(graph.nodes)) {
    if (!visited.has(key)) {
      orderedKeys.push(key);
    }
  }

  const isHorizontal = direction === 'horizontal';

  const nodes: WorkflowFlowNode[] = [
    {
      id: '__trigger__',
      type: 'trigger',
      position: isHorizontal ? { x: 40, y: 180 } : { x: 180, y: 20 },
      draggable: false,
      data: {
        kind: 'trigger',
        direction,
        triggerType: triggerMeta.triggerType,
        scheduleFreq: triggerMeta.scheduleFreq,
        scheduleDay: triggerMeta.scheduleDay,
        scheduleHour: triggerMeta.scheduleHour,
        cronExpression: triggerMeta.cronExpression,
      },
    },
  ];

  const edges: WorkflowFlowEdge[] = [];
  if (orderedKeys.length > 0) {
    edges.push({
      id: `edge-trigger-${orderedKeys[0]}`,
      source: '__trigger__',
      target: orderedKeys[0],
      type: 'insertable',
      data: { afterStepKey: null, beforeStepKey: orderedKeys[0] },
    });
  }

  const X_START = 380;
  const X_GAP = 340;
  const Y_START = 155;
  const Y_GAP = 145;

  orderedKeys.forEach((stepKey, idx) => {
    const schema = graph.nodes[stepKey];
    const latestRun = latestByStep.get(stepKey);
    const isQcWithBranches =
      schema.nodeType === 'QUALITY_CHECK' &&
      ((schema.branches && schema.branches.length > 0) || Boolean(schema.defaultNextStepKey));

    nodes.push({
      id: stepKey,
      type: isQcWithBranches ? 'qcBranch' : 'action',
      position: isHorizontal ? { x: X_START + idx * X_GAP, y: 180 } : { x: 180, y: Y_START + idx * Y_GAP },
      draggable: false,
      data: {
        kind: 'action',
        direction,
        stepKey,
        nodeType: schema.nodeType,
        config: schema.config ?? {},
        maxLoopIterations: schema.maxLoopIterations,
        runStatus: latestRun?.status,
        iterationCount: countByStep.get(stepKey) ?? 0,
      },
    });

    if (schema.branches && schema.branches.length > 0) {
      const passTarget = schema.branches[0].targetStepKey;
      if (passTarget && graph.nodes[passTarget]) {
        edges.push({
          id: `edge-${stepKey}-pass-${passTarget}`,
          source: stepKey,
          sourceHandle: 'pass',
          target: passTarget,
          type: 'insertable',
          label: 'Đạt',
          style: { stroke: '#16a34a', strokeWidth: 2 },
          data: { afterStepKey: stepKey, beforeStepKey: passTarget },
        });
      }
      if (schema.defaultNextStepKey && graph.nodes[schema.defaultNextStepKey]) {
        const retryTarget = schema.defaultNextStepKey;
        edges.push({
          id: `edge-${stepKey}-retry-${retryTarget}`,
          source: stepKey,
          sourceHandle: 'retry',
          target: retryTarget,
          type: 'smoothstep',
          animated: true,
          label: 'Chưa đạt (Sửa lại)',
          style: { stroke: '#ea580c', strokeDasharray: '5 4', strokeWidth: 2 },
        });
      }
    } else if (schema.nextStepKey && graph.nodes[schema.nextStepKey]) {
      edges.push({
        id: `edge-${stepKey}-${schema.nextStepKey}`,
        source: stepKey,
        target: schema.nextStepKey,
        type: 'insertable',
        data: { afterStepKey: stepKey, beforeStepKey: schema.nextStepKey },
      });
    }
  });

  return { nodes, edges };
}

export function insertStepInGraph(
  graph: WorkflowGraphJson,
  afterStepKey: string | null,
  beforeStepKey: string | null,
  newNodeType: WorkflowNodeType
): { graph: WorkflowGraphJson; newStepKey: string } {
  const existingKeys = new Set(Object.keys(graph.nodes));
  const prefix = newNodeType.toLowerCase().replace(/[^a-z]+/g, '_');
  let counter = 1;
  while (existingKeys.has(`${prefix}_${counter}`)) {
    counter += 1;
  }
  const newStepKey = `${prefix}_${counter}`;

  const defaultConfig: WorkflowNodeConfig =
    newNodeType === 'GENERATE_CONTENT'
      ? { channel: 'FACEBOOK', formatType: 'CAPTION', tone: 'FRIENDLY' }
      : newNodeType === 'GENERATE_VISUAL'
        ? { aspectRatio: '4:5', formatType: 'SOCIAL_POST_IMAGE' }
        : newNodeType === 'QUALITY_CHECK'
          ? { executionMode: 'DETERMINISTIC_ONLY' }
          : newNodeType === 'HUMAN_APPROVAL'
            ? { notifyChannels: ['TELEGRAM'] }
            : {};

  const newNode: WorkflowNodeSchema = {
    nodeType: newNodeType,
    config: defaultConfig,
    ...(beforeStepKey ? { nextStepKey: beforeStepKey } : {}),
  };

  const nextNodes: Record<string, WorkflowNodeSchema> = {
    ...graph.nodes,
    [newStepKey]: newNode,
  };

  let nextStart = graph.startStepKey;
  if (afterStepKey === null) {
    nextStart = newStepKey;
  } else if (nextNodes[afterStepKey]) {
    const prev = { ...nextNodes[afterStepKey] };
    if (prev.branches && prev.branches.length > 0 && prev.branches[0].targetStepKey === beforeStepKey) {
      prev.branches = [
        { ...prev.branches[0], targetStepKey: newStepKey },
        ...prev.branches.slice(1),
      ];
    } else {
      prev.nextStepKey = newStepKey;
    }
    nextNodes[afterStepKey] = prev;
  }

  return {
    graph: { startStepKey: nextStart, nodes: nextNodes },
    newStepKey,
  };
}

export function removeStepFromGraph(
  graph: WorkflowGraphJson,
  stepKeyToRemove: string
): WorkflowGraphJson {
  const target = graph.nodes[stepKeyToRemove];
  if (!target || Object.keys(graph.nodes).length <= 1) {
    return graph;
  }
  const successorKey = target.nextStepKey || target.branches?.[0]?.targetStepKey;
  const nextNodes: Record<string, WorkflowNodeSchema> = {};

  for (const [key, node] of Object.entries(graph.nodes)) {
    if (key === stepKeyToRemove) continue;
    const copy: WorkflowNodeSchema = { ...node };
    if (copy.nextStepKey === stepKeyToRemove) {
      copy.nextStepKey = successorKey;
    }
    if (copy.defaultNextStepKey === stepKeyToRemove) {
      copy.defaultNextStepKey = successorKey;
    }
    if (copy.branches) {
      copy.branches = copy.branches
        .map((b) => (b.targetStepKey === stepKeyToRemove && successorKey ? { ...b, targetStepKey: successorKey } : b))
        .filter((b) => b.targetStepKey !== stepKeyToRemove);
    }
    nextNodes[key] = copy;
  }

  const nextStart =
    graph.startStepKey === stepKeyToRemove
      ? successorKey || Object.keys(nextNodes)[0]
      : graph.startStepKey;

  return { startStepKey: nextStart, nodes: nextNodes };
}
