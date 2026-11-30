export type ScoreUnit = 'moves' | 'attempts' | 'ms' | 'points' | 'seconds' | 'errors' | 'meters';
export interface ScoreRule {
  unit: ScoreUnit;
  lower?: boolean;
  min: number;
  max?: number;
}
export const scoreRules: Readonly<Record<string, ScoreRule>>;
export function getScoreRule(slug: string): ScoreRule | undefined;
