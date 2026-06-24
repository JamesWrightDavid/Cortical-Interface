/** Raw tick payload as returned by GET /api/ticks or emitted on GET /api/stream/ticks.
 *  Mirrors TickRecord from src/cortical_agents/agent/telemetry.py.
 */
export interface RawTickRecord {
  tick: number | null
  ts: number
  candidates: Array<{ source: string; content: string; salience: number }>
  winner: { source: string; content: string; salience: number } | null
  broadcast: Array<{ source: string; content: string; salience: number }>
  deliberation: string | null
  model: string | null
  cost_usd: number | null
  tokens: { input: number; output: number } | null
  scores: unknown[]
  error: string | null
  subconscious: { episodes_seen: number; reflected: number; escalated: number; archived: number } | null
  limbic: {
    valence: number
    arousal: number
    permitted_tier: string | null
    drives: { energy_budget: number; social: number; curiosity: number; uncertainty: number; error_rate: number }
    priorities: { conserve: number; explore: number; retrieve: number; ask: number } | null
  } | null
  self_model: unknown | null
  world_model: { surprise: number; predicted: string | null; dormant: boolean } | null
  voting: {
    percept: string | null
    agreement: number
    conflict: number
    support: number
    escalated: boolean
    held: boolean
    frames: string[]
    per_frame: Record<string, number>
  } | null
  neuromod: {
    da: number; ne: number; ach: number; ht: number
    gate_adjust: number; learning_rate_gain: number
    write_priority: number; precision: number; meta_lr: number; patience: number
  } | null
  phase: { alpha: number; theta: number; explore: boolean } | null
  replay: unknown | null
  value: { value: number; w_norm: number } | null
  dmn: { seeds: number; imagined: number; trajectories: unknown[] } | null
  state: { continuity: number; dim: number } | null
  preconscious: { buffered: number } | null
}

export interface ThoughtLine {
  ts: number
  tick: number | null
  kind: 'observation' | 'deliberation' | 'rest' | 'error' | 'escalation'
  text: string
}
