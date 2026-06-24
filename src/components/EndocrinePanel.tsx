import type { Neuromodulators } from '../types/BrainState'

const NEURO_DEFS = [
  { key: 'dopamine'      as const, label: 'DA',  color: '#00f7ff', glow: '#00f7ff' },
  { key: 'noradrenaline' as const, label: 'NE',  color: '#ffc800', glow: '#ffc800' },
  { key: 'acetylcholine' as const, label: 'ACh', color: '#00ff9d', glow: '#00ff9d' },
  { key: 'serotonin'     as const, label: '5HT', color: '#39ff14', glow: '#39ff14' },
  { key: 'melatonin'     as const, label: 'MEL', color: '#818cf8', glow: '#818cf8', derived: true },
  { key: 'cortisol'      as const, label: 'CRT', color: '#ef4444', glow: '#ef4444', derived: true },
]

interface Props {
  neuro: Neuromodulators
}

export default function EndocrinePanel({ neuro }: Props) {
  return (
    <div className="flex flex-col h-full">
      <div className="text-[10px] text-gray-500 font-mono px-2 pt-2 pb-1 uppercase tracking-widest">
        Neuromodulators
      </div>
      <div className="flex gap-1.5 flex-1 items-end px-2 pb-2">
        {NEURO_DEFS.map(def => {
          const value = neuro[def.key] as number
          const pct   = Math.round(value * 100)

          return (
            <div key={def.key} className="flex flex-col items-center gap-1 flex-1">
              {/* Bar container */}
              <div className="relative w-full flex-1 min-h-[60px] flex items-end">
                <div
                  className="w-full rounded-t-sm transition-all duration-700 ease-out neon-bar"
                  style={{
                    height: `${Math.max(2, pct)}%`,
                    background: def.color,
                    boxShadow: `0 0 8px ${def.glow}, 0 0 16px ${def.glow}55`,
                  }}
                />
              </div>
              {/* Label */}
              <div className="flex flex-col items-center gap-0.5">
                <span
                  className="text-[9px] font-mono"
                  style={{ color: def.color }}
                  title={def.derived ? 'Derived from cognitive state' : 'Real telemetry'}
                >
                  {def.derived ? '○' : '●'}
                </span>
                <span className="text-[9px] font-mono text-gray-400">{def.label}</span>
                <span className="text-[9px] font-mono text-gray-600">{pct}</span>
              </div>
            </div>
          )
        })}
      </div>
      <div className="text-[9px] text-gray-600 font-mono px-2 pb-1 flex gap-3">
        <span>● real telemetry</span>
        <span>○ derived</span>
      </div>
    </div>
  )
}
