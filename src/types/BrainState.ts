export interface RegionActivation {
  activation: number
  label: string
}

/** Derived EEG-style cognitive indicators — NOT measured neural signals. */
export interface EEGBands {
  delta: number
  theta: number
  alpha: number
  beta: number
  gamma: number
}

/**
 * Neuromodulators. `_real` lists the four that come directly from neuromod telemetry.
 * `melatonin` and `cortisol` are derived from cognitive state.
 */
export interface Neuromodulators {
  dopamine: number
  noradrenaline: number
  acetylcholine: number
  serotonin: number
  melatonin: number
  cortisol: number
  _real: readonly string[]
}

export interface Drives {
  energy_budget: number
  social: number
  curiosity: number
  uncertainty: number
  error_rate: number
}

export interface Affect {
  valence: number
  arousal: number
  tier: string | null
  priorities: {
    conserve: number
    explore: number
    retrieve: number
    ask: number
  } | null
}

export interface S0 {
  awake: boolean
  dormant: boolean
}

export interface VotingSnapshot {
  percept: string | null
  agreement: number
  conflict: number
  support: number
  escalated: boolean
  held: boolean
  per_frame: Record<string, number>
}

export interface CognitionSnapshot {
  tick: number | null
  ts: number
  winner: { source: string; content: string; salience: number } | null
  broadcast: Array<{ source: string; content: string; salience: number }>
  deliberation: string | null
  model: string | null
  cost_usd: number | null
  world_surprise: number | null
  error: string | null
  voting: VotingSnapshot | null
}

export interface BrainState {
  ts: number
  regions: Record<string, RegionActivation>
  eeg: EEGBands
  neuro: Neuromodulators
  drives: Drives
  affect: Affect
  s0: S0
  cognition: CognitionSnapshot
}
