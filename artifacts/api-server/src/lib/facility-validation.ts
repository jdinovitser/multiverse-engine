import { z } from 'zod';

const text = (max: number) => z.string().min(1).max(max);
const settings = z.object({
  type: z.enum(['invention', 'world', 'character', 'story']),
  chaos: z.number().int().min(1).max(3), imagination: z.number().int().min(1).max(3),
  distortion: z.number().int().min(1).max(3), unexpectedness: z.number().int().min(1).max(3),
});
const experiment = z.object({
  version: z.literal(1), settings, classification: text(100),
  method: text(10000), observation: text(10000), safetyNote: text(2000),
});
const portal = z.object({
  version: z.literal(1), profile: text(100), name: text(500), premise: text(500),
  description: text(100000), rules: z.array(text(10000)).min(2).max(10),
  life: text(100000), surprise: text(100000), story: text(100000),
  discoveries: z.array(z.object({
    id: text(100), kind: z.enum(['location', 'character', 'secret']),
    title: text(500), body: text(20000), ruleSnapshot: z.array(text(10000)).max(10),
  })).max(60),
  ruleChanges: z.array(z.object({
    id: text(100), label: text(500), index: z.number().int().min(1).max(9),
    rule: text(10000), consequence: text(10000),
  })).max(10),
  lineage: z.object({ parentId: text(100), before: text(10000), after: text(10000) }).optional(),
});
const object = (v: unknown): v is Record<string, unknown> => Boolean(v && typeof v === 'object' && !Array.isArray(v));

/** Validate optional additions without rewriting older session documents. */
export function facilityValidationIssues(value: unknown): string[] {
  if (!object(value)) return ['The exploration must be a document.'];
  const errors: string[] = [];
  if (object(value.input) && value.input.lab !== undefined && !settings.safeParse(value.input.lab).success) errors.push('Experiment settings are invalid.');
  if (object(value.uiState)) {
    if (value.uiState.labSettings !== undefined && !settings.safeParse(value.uiState.labSettings).success) errors.push('Draft experiment settings are invalid.');
    if (value.uiState.labPrompt !== undefined && !z.string().max(500).safeParse(value.uiState.labPrompt).success) errors.push('Keep the lab prompt under 500 characters.');
  }
  if (!Array.isArray(value.possibilities)) return errors;
  const ids = new Set(value.possibilities.filter(object).map(p => p.id));
  for (const p of value.possibilities.filter(object)) {
    if (p.experiment !== undefined && (p.mode !== 'make-it-weird' || !experiment.safeParse(p.experiment).success))
      errors.push('A laboratory discovery has invalid reference data.');
    if (p.portalWorld !== undefined) {
      const parsed = portal.safeParse(p.portalWorld);
      if (p.mode !== 'what-if' || !parsed.success) { errors.push('A portal world has invalid or incomplete reference data.'); continue; }
      const w = parsed.data;
      if (w.premise !== p.originalInput) errors.push('The world premise does not match its original question.');
      const discoveryIds = new Set<string>();
      for (const d of w.discoveries) {
        if (discoveryIds.has(d.id) || d.ruleSnapshot.length !== w.rules.length || !d.ruleSnapshot.every((r, i) => r === w.rules[i]))
          errors.push('A discovery does not match its world’s active rules.');
        discoveryIds.add(d.id);
      }
      const changeIds = new Set<string>();
      for (const c of w.ruleChanges) {
        if (changeIds.has(c.id) || c.index >= w.rules.length) errors.push('A world rule change is invalid.');
        changeIds.add(c.id);
      }
      if (w.lineage && !ids.has(w.lineage.parentId)) errors.push('A changed world is missing its original world reference.');
    }
    if (errors.length >= 10) break;
  }
  return errors.slice(0, 10);
}
