import type { BrainState } from '../types/BrainState'
import type { Liveness } from '../lib/useTicks'

interface Props {
  latest: BrainState | null
  liveness: Liveness
}

const LIVENESS_COLOR: Record<Liveness, string> = {
  live:     'text-cyan-400',
  stale:    'text-amber-400',
  dormant:  'text-blue-400',
  'no-data':'text-gray-500',
}

const LIVENESS_LABEL: Record<Liveness, string> = {
  live:     'LIVE',
  stale:    'STALE',
  dormant:  'DORMANT',
  'no-data':'NO DATA',
}

const TIER_COLOR: Record<string, string> = {
  haiku:  'text-green-400 border-green-400/30',
  sonnet: 'text-cyan-400 border-cyan-400/30',
  opus:   'text-magenta-400 border-magenta-400/30',
}

export default function StatusBar({ latest, liveness }: Props) {
  const tick = latest?.cognition.tick
  const model = latest?.cognition.model
  const tier = model?.includes('haiku') ? 'haiku' : model?.includes('opus') ? 'opus' : model ? 'sonnet' : null
  const tierColor = tier ? (TIER_COLOR[tier] ?? 'text-gray-400 border-gray-400/30') : ''
  const dormant = latest?.s0.dormant ?? false
  const dotColor = LIVENESS_COLOR[liveness]

  return (
    <div className="flex items-center gap-4 px-4 h-9 border-b border-cyan-500/10 text-xs font-mono shrink-0">
      {/* Liveness */}
      <span className={`flex items-center gap-1.5 ${dotColor}`}>
        <span className="text-base leading-none">●</span>
        <span>{LIVENESS_LABEL[liveness]}</span>
      </span>

      {/* Tick counter */}
      {tick != null && (
        <span className="text-gray-400">
          tick <span className="text-gray-200">#{tick}</span>
        </span>
      )}

      {/* Tier badge */}
      {tier && (
        <span className={`px-1.5 py-0.5 border rounded text-[10px] uppercase tracking-wider ${tierColor}`}>
          {tier}
        </span>
      )}

      {/* Cost */}
      {latest?.cognition.cost_usd != null && (
        <span className="text-gray-500">
          ${latest.cognition.cost_usd.toFixed(5)}
        </span>
      )}

      <div className="flex-1" />

      {/* S0 state */}
      <span className={`px-2 py-0.5 rounded text-[10px] uppercase tracking-wider ${dormant ? 'text-blue-400 bg-blue-400/10' : 'text-green-400 bg-green-400/10'}`}>
        {dormant ? 'dormant' : 'awake'}
      </span>

      {/* Model */}
      {model && (
        <span className="text-gray-500 truncate max-w-[180px]">{model}</span>
      )}
    </div>
  )
}
