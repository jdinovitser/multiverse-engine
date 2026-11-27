export type Mode = 'what-if' | 'make-it-weird';
export type Weirdness = 1 | 2 | 3;
export interface EngineInput { text: string; mode: Mode; seed?: number; weirdness?: Weirdness; constraints?: string[] }
export interface EngineContext { keywords: string[]; classification: string; constraints: string[]; ancestors: string[]; decisions: string[] }
export interface PossibilityScore { diversity: number; surprise: number }
export interface Possibility {
  id: string; title: string; subtitle: string; description: string; changed: string;
  dailyLife: string; society: string; technology: string; culture: string; economy: string;
  relationships: string; environment: string; twist: string; features: string[]; questions: string[];
  decisions: string[]; theme: string; parentIds: string[]; operation: string; score: PossibilityScore;
  originalInput: string; seed: number; mode: Mode; weirdness: Weirdness;
}
export interface PossibilitySet { possibilities: Possibility[]; seed: number; diversity: number; surprise: number; classification: string; keywords: string[]; notice?: string }
export interface GenerationStrategy { mode: Mode; generate(input: EngineInput, context: EngineContext, seed: number): Possibility[] }
export interface BranchRequest { possibility: Possibility; category: string; decision?: string; seed?: number }
export interface CombineRequest { first: Possibility; second: Possibility; seed?: number }
export interface MutationRequest { possibility: Possibility; operation: string; seed?: number }
export interface ExplorationCheckpoint { id: string; label: string; createdAt: string; snapshot: string }
export interface ExplorationSession {
  draft?: boolean;
  id: string; title: string; input: EngineInput; possibilities: Possibility[];
  history: { id: string; possibilityId: string; action: string; timestamp: string }[];
  checkpoints: ExplorationCheckpoint[]; createdAt: string; updatedAt: string; selectedId?: string; favorites: string[];
  /** Optional resumable view context. Unknown/deleted IDs must fall back gracefully. */
  uiState?: ExplorationUiState;
}
export interface ExplorationUiState {
  activeCategory?: string;
  comparePair?: [string, string];
  customMutation?: string;
  partnerId?: string;
}
export type ComparisonResult = { dimension: string; first: string; second: string }[];
