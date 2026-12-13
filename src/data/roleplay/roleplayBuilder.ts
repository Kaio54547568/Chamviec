import type { CareerTask } from '../../types/index.ts';

export interface RoleplayOptionSeed {
  label: string;
  reasoning: string;
  outcome: string;
  tone: 'positive' | 'warning' | 'neutral';
  score: number;
}

export interface RoleplayStageSeed {
  title: string;
  description: string;
  options: RoleplayOptionSeed[];
}

export interface RoleplayScenarioSeed {
  id: string;
  careerId: string;
  careerTitle: string;
  title: string;
  durationMinutes?: number;
  scenario: string;
  instructions: [string, string, string];
  stages: [RoleplayStageSeed, RoleplayStageSeed, RoleplayStageSeed];
  rubric: [
    { criterion: string; description: string },
    { criterion: string; description: string },
    { criterion: string; description: string },
  ];
}

export function buildRoleplayTask(seed: RoleplayScenarioSeed): CareerTask {
  return {
    id: seed.id,
    careerId: seed.careerId,
    careerTitle: seed.careerTitle,
    title: seed.title,
    durationMinutes: seed.durationMinutes ?? 10,
    scenario: seed.scenario,
    instructions: seed.instructions,
    stages: seed.stages.map((st, sIdx) => ({
      stageNumber: sIdx + 1,
      title: st.title,
      description: st.description,
      options: st.options.map((opt, oIdx) => ({
        id: `${seed.id}-s${sIdx + 1}-o${oIdx + 1}`,
        label: opt.label,
        reasoning: opt.reasoning,
        outcomeDescription: opt.outcome,
        feedbackTone: opt.tone,
        scoreDelta: opt.score,
      })),
    })),
    rubric: seed.rubric,
  };
}
