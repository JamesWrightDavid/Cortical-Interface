import type { BrainState, EEGBands, Neuromodulators, Drives, Affect, S0, CognitionSnapshot, VotingSnapshot } from '../types/BrainState'
import type { RawTickRecord } from '../types/TickRecord'

function clamp(x: number | null | undefined, lo = 0, hi = 1): number {
  if (x == null || !isFinite(x)) return 0
  return x < lo ? lo : x > hi ? hi : x
}

export const REGION_IDS = [
  'prefrontal_dlpfc',
  'prefrontal_vmpfc',
  'anterior_cingulate',
  'insula',
  'hippocampus',
  'amygdala',
  'nucleus_accumbens',
  'basal_ganglia',
  'thalamus',
  'default_mode_network',
  'temporal_association',
  'parietal',
  'cerebellum',
  'brainstem',
  'locus_coeruleus',
  'occipital',
] as const

export function tickToBrainState(raw: RawTickRecord): BrainState {
  const limbic     = raw.limbic     ?? {} as NonNullable<typeof raw.limbic>
  const neuromod   = raw.neuromod   ?? {} as NonNullable<typeof raw.neuromod>
  const worldModel = raw.world_model ?? {} as NonNullable<typeof raw.world_model>
  const voting     = raw.voting     ?? {} as NonNullable<typeof raw.voting>
  const phase      = raw.phase      ?? {} as NonNullable<typeof raw.phase>
  const subcon     = raw.subconscious ?? {} as NonNullable<typeof raw.subconscious>
  const dmn        = raw.dmn        ?? {} as NonNullable<typeof raw.dmn>
  const precon     = raw.preconscious ?? {} as NonNullable<typeof raw.preconscious>
  const value      = raw.value      ?? {} as NonNullable<typeof raw.value>
  const drivesRaw  = (limbic as any).drives ?? {} as NonNullable<NonNullable<typeof raw.limbic>['drives']>

  const winner      = raw.winner ?? null
  const broadcast   = raw.broadcast ?? []
  const dormant     = Boolean((worldModel as any).dormant)
  const arousal     = clamp((limbic as any).arousal)
  const wSalience   = clamp(winner?.salience)
  const wSurprise   = clamp((worldModel as any).surprise)
  const errorRate   = clamp((drivesRaw as any).error_rate)

  const subRatio = (() => {
    const seen = (subcon as any).episodes_seen ?? 0
    const refl = (subcon as any).reflected ?? 0
    return seen > 0 ? clamp(refl / Math.max(seen, 1)) : 0
  })()

  const regions: BrainState['regions'] = {
    prefrontal_dlpfc:    { activation: wSalience,                                        label: 'dlPFC' },
    prefrontal_vmpfc:    { activation: clamp((value as any).value),                      label: 'vmPFC / OFC' },
    anterior_cingulate:  { activation: clamp((voting as any).conflict),                  label: 'Anterior Cingulate' },
    insula:              { activation: errorRate,                                          label: 'Insula' },
    hippocampus:         { activation: subRatio,                                           label: 'Hippocampus' },
    amygdala:            { activation: arousal,                                            label: 'Amygdala' },
    nucleus_accumbens:   { activation: clamp((neuromod as any).da),                      label: 'Nucleus Accumbens' },
    basal_ganglia:       { activation: clamp((voting as any).support),                   label: 'Basal Ganglia' },
    thalamus:            { activation: clamp(((precon as any).buffered ?? 0) / 5),       label: 'Thalamus' },
    default_mode_network:{ activation: clamp(((dmn as any).imagined ?? 0) / 5),         label: 'Default Mode Network' },
    temporal_association:{ activation: clamp(1 - wSurprise),                             label: 'Temporal Association' },
    parietal:            { activation: clamp(broadcast.length / 5),                      label: 'Parietal' },
    cerebellum:          { activation: clamp((phase as any).alpha),                      label: 'Cerebellum' },
    brainstem:           { activation: clamp((drivesRaw as any).energy_budget),          label: 'Brainstem' },
    locus_coeruleus:     { activation: clamp((neuromod as any).ne),                      label: 'Locus Coeruleus' },
    occipital:           { activation: 0,                                                  label: 'Occipital (visual, not built)' },
  }

  const thetaV = clamp((phase as any).theta ?? 0.3)
  const alphaV = clamp((phase as any).alpha ?? (1 - arousal))
  const betaV  = clamp(arousal * 0.6 + wSalience * 0.4)
  const achV   = clamp((neuromod as any).ach ?? 0.2)
  const agreeV = clamp((voting as any).agreement ?? 0.2)

  const eeg: EEGBands = {
    delta: dormant ? 0.8 : 0.1,
    theta: thetaV,
    alpha: alphaV,
    beta:  betaV,
    gamma: clamp(agreeV * 0.5 + achV * 0.5),
  }

  const neuro: Neuromodulators = {
    dopamine:      clamp((neuromod as any).da),
    noradrenaline: clamp((neuromod as any).ne),
    acetylcholine: clamp((neuromod as any).ach),
    serotonin:     clamp((neuromod as any).ht),
    melatonin:     dormant ? 0.8 : clamp(1 - arousal),
    cortisol:      clamp(wSurprise * 0.6 + errorRate * 0.4),
    _real:         ['dopamine', 'noradrenaline', 'acetylcholine', 'serotonin'],
  }

  const drives: Drives = {
    energy_budget: clamp((drivesRaw as any).energy_budget),
    social:        clamp((drivesRaw as any).social),
    curiosity:     clamp((drivesRaw as any).curiosity),
    uncertainty:   clamp((drivesRaw as any).uncertainty),
    error_rate:    errorRate,
  }

  const affect: Affect = {
    valence:    Number((limbic as any).valence ?? 0),
    arousal,
    tier:       (limbic as any).permitted_tier ?? null,
    priorities: (limbic as any).priorities ?? null,
  }

  const s0: S0 = {
    awake:   !dormant,
    dormant,
  }

  const vSnap = raw.voting
  const votingSnap: VotingSnapshot | null = vSnap ? {
    percept:    vSnap.percept,
    agreement:  vSnap.agreement,
    conflict:   vSnap.conflict,
    support:    vSnap.support,
    escalated:  vSnap.escalated,
    held:       vSnap.held,
    per_frame:  vSnap.per_frame,
  } : null

  const cognition: CognitionSnapshot = {
    tick:           raw.tick,
    ts:             Number(raw.ts ?? 0),
    winner,
    broadcast,
    deliberation:   raw.deliberation,
    model:          raw.model,
    cost_usd:       raw.cost_usd,
    world_surprise: raw.world_model ? wSurprise : null,
    error:          raw.error,
    voting:         votingSnap,
  }

  return {
    ts: Number(raw.ts ?? 0),
    regions,
    eeg,
    neuro,
    drives,
    affect,
    s0,
    cognition,
  }
}

export const EMPTY_BRAIN_STATE: BrainState = {
  ts: 0,
  regions: Object.fromEntries(
    REGION_IDS.map(id => [id, { activation: 0, label: id }])
  ),
  eeg:    { delta: 0.1, theta: 0.3, alpha: 0.7, beta: 0.2, gamma: 0.1 },
  neuro:  { dopamine: 0.5, noradrenaline: 0.3, acetylcholine: 0.4, serotonin: 0.5, melatonin: 0.3, cortisol: 0.2, _real: ['dopamine', 'noradrenaline', 'acetylcholine', 'serotonin'] },
  drives: { energy_budget: 0.8, social: 0.4, curiosity: 0.5, uncertainty: 0.3, error_rate: 0.1 },
  affect: { valence: 0.1, arousal: 0.3, tier: null, priorities: null },
  s0:     { awake: true, dormant: false },
  cognition: {
    tick: null, ts: 0, winner: null, broadcast: [],
    deliberation: null, model: null, cost_usd: null,
    world_surprise: null, error: null, voting: null,
  },
}
