import { describe, expect, it } from 'vitest';
import {
  WORKFLOW_RECIPES,
  buildCronExpression,
  graphToReactFlow,
  insertStepInGraph,
  parseWorkflowGraph,
  removeStepFromGraph,
  serializeWorkflowGraph,
} from '../utils/graph-serializer';

describe('graph-serializer', () => {
  it('serializes and parses all 4 built-in recipe templates cleanly', () => {
    expect(WORKFLOW_RECIPES).toHaveLength(4);
    for (const recipe of WORKFLOW_RECIPES) {
      const json = serializeWorkflowGraph(recipe.graph);
      const reparsed = parseWorkflowGraph(json);
      expect(reparsed.startStepKey).toBe(recipe.graph.startStepKey);
      expect(Object.keys(reparsed.nodes)).toEqual(Object.keys(recipe.graph.nodes));
    }
  });

  it('converts a QC branch graph into React Flow nodes and edges with pass + retry handles', () => {
    const weekly = WORKFLOW_RECIPES[0];
    const { nodes, edges } = graphToReactFlow(weekly.graph, {
      triggerType: 'SCHEDULED',
      scheduleFreq: 'WEEKLY',
      scheduleDay: '1',
      scheduleHour: '8',
    });

    expect(nodes[0].id).toBe('__trigger__');
    expect(nodes.some((n) => n.id === 'qc_1' && n.type === 'qcBranch')).toBe(true);
    expect(edges.some((e) => e.source === 'qc_1' && e.sourceHandle === 'pass')).toBe(true);
    expect(edges.some((e) => e.source === 'qc_1' && e.sourceHandle === 'retry')).toBe(true);
  });

  it('inserts and removes steps while keeping startStepKey and links valid', () => {
    const base = WORKFLOW_RECIPES[3].graph; // content_1 -> qc_1
    const { graph: withVisual, newStepKey } = insertStepInGraph(
      base,
      'content_1',
      'qc_1',
      'GENERATE_VISUAL'
    );

    expect(withVisual.nodes.content_1.nextStepKey).toBe(newStepKey);
    expect(withVisual.nodes[newStepKey].nextStepKey).toBe('qc_1');

    const restored = removeStepFromGraph(withVisual, newStepKey);
    expect(restored.nodes[newStepKey]).toBeUndefined();
    expect(restored.nodes.content_1.nextStepKey).toBe('qc_1');
  });

  it('builds 5-field cron expressions for daily and weekly schedules', () => {
    expect(buildCronExpression('DAILY', '1', '9')).toBe('0 9 * * *');
    expect(buildCronExpression('WEEKLY', '1', '8')).toBe('0 8 * * 1');
  });
});
