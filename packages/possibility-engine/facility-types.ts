export type ExperimentType = 'invention' | 'world' | 'character' | 'story';
export interface ExperimentSettings {
  type: ExperimentType;
  chaos: 1 | 2 | 3;
  imagination: 1 | 2 | 3;
  distortion: 1 | 2 | 3;
  unexpectedness: 1 | 2 | 3;
}
export interface LabExperiment {
  version: 1;
  settings: ExperimentSettings;
  classification: string;
  method: string;
  observation: string;
  safetyNote: string;
}
export type DiscoveryKind = 'location' | 'character' | 'secret';
export interface WorldDiscovery {
  id: string;
  kind: DiscoveryKind;
  title: string;
  body: string;
  ruleSnapshot: string[];
}
export interface WorldRuleChange {
  id: string;
  label: string;
  index: number;
  rule: string;
  consequence: string;
}
export interface PortalWorld {
  version: 1;
  profile: string;
  name: string;
  premise: string;
  description: string;
  rules: string[];
  life: string;
  surprise: string;
  story: string;
  discoveries: WorldDiscovery[];
  ruleChanges: WorldRuleChange[];
  lineage?: { parentId: string; before: string; after: string };
}
