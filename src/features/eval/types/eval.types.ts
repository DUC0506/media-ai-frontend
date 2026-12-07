import type { AiCapability } from '@/features/settings/cost-ledger/types/cost-ledger.types';

export type EvalUseCaseType = 'TEXT' | 'IMAGE' | 'VIDEO' | 'VIETNAMESE';

export interface EvalSuite {
  id: string;
  organizationId: string | null;
  code: string;
  name: string;
  useCaseType: EvalUseCaseType;
  capability: AiCapability;
  description: string | null;
  rubric: Record<string, unknown>;
  active: boolean;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EvalCase {
  id: string;
  suiteId: string;
  caseKey: string;
  title: string;
  inputPrompt: string;
  systemPrompt: string | null;
  expectedFacts: string[];
  prohibitedTerms: string[];
  vietnameseChecksEnabled: boolean;
  referenceOutput: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface EvalRun {
  id: string;
  organizationId: string;
  suiteId: string;
  providerCode: string;
  modelCode: string;
  promptVersion: string;
  status: string;
  totalCases: number;
  passedCases: number;
  avgScore: number;
  productFactErrorRate: number;
  spellingErrorRate: number;
  brandRuleViolationRate: number;
  totalCostMicroUsd: number;
  triggeredBy: string | null;
  startedAt: string;
  completedAt: string | null;
  createdAt: string;
}

export interface EvalCaseResult {
  id: string;
  runId: string;
  caseId: string;
  actualOutput: string;
  passed: boolean;
  score: number;
  wrongProductInfo: boolean;
  spellingError: boolean;
  brandRuleViolation: boolean;
  latencyMs: number;
  costMicroUsd: number;
}

export interface SuiteDetailView {
  suite: EvalSuite;
  cases: EvalCase[];
}

export interface EvalRunDetailView {
  run: EvalRun;
  results: EvalCaseResult[];
}

export interface EvalRunComparisonView {
  suiteId: string;
  baselineRun: EvalRun;
  candidateRun: EvalRun;
  avgScoreDelta: number;
  passRateDelta: number;
  productFactErrorRateDelta: number;
  spellingErrorRateDelta: number;
  brandRuleViolationRateDelta: number;
  costDeltaMicroUsd: number;
  regressedCaseIds: string[];
  improvedCaseIds: string[];
  regressionDetected: boolean;
}

export interface CreateSuiteRequest {
  code: string;
  name: string;
  useCaseType: EvalUseCaseType;
  capability: AiCapability;
  description?: string;
}

export interface AddCaseRequest {
  caseKey: string;
  title: string;
  inputPrompt: string;
  systemPrompt?: string;
  expectedFacts?: string[];
  prohibitedTerms?: string[];
  vietnameseChecksEnabled?: boolean;
  referenceOutput?: string;
}

export interface RunSuiteRequest {
  preferredProviderCode?: string;
  preferredModelCode?: string;
  promptVersion?: string;
  workspaceId?: string;
  brandId?: string;
}
