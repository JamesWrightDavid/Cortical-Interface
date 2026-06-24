import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  ReferenceLine, ResponsiveContainer, Tooltip,
} from 'recharts'
import type { BrainState } from '../types/BrainState'

interface Props {
  ticks: BrainState[]
}

export default function AffectPlot({ ticks }: Props) {
  const trail = ticks.slice(-11)
  const current = trail[trail.length - 1]

  // Build layered trail points: older = more transparent
  const trailPoints = trail.slice(0, -1).map((t, i) => ({
    x: t.affect.valence,
    y: t.affect.arousal,
    opacity: 0.05 + (i / Math.max(trail.length - 2, 1)) * 0.5,
  }))

  const currentPoint = current
    ? [{ x: current.affect.valence, y: current.affect.arousal }]
    : []

  return (
    <div className="flex flex-col h-full">
      <div className="text-[10px] text-gray-500 font-mono px-2 pt-2 uppercase tracking-widest">
        Affect Circumplex
      </div>
      <div className="flex-1 min-h-0 relative">
        {/* Quadrant labels */}
        <div className="absolute inset-0 pointer-events-none z-10 text-[8px] text-gray-700 font-mono">
          <span className="absolute top-4 left-2">distressed</span>
          <span className="absolute top-4 right-2">excited</span>
          <span className="absolute bottom-4 left-2">calm</span>
          <span className="absolute bottom-4 right-2">content</span>
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 12, right: 12, bottom: 12, left: 0 }}>
            <CartesianGrid stroke="#0f172a" strokeDasharray="2 4" />
            <XAxis
              type="number" dataKey="x" domain={[-1, 1]} name="valence"
              tick={{ fill: '#4b5563', fontSize: 8, fontFamily: 'JetBrains Mono, monospace' }}
              tickLine={false} axisLine={{ stroke: '#1e293b' }}
              label={{ value: 'valence', position: 'insideBottom', offset: -4, fill: '#4b5563', fontSize: 8 }}
            />
            <YAxis
              type="number" dataKey="y" domain={[0, 1]} name="arousal"
              tick={{ fill: '#4b5563', fontSize: 8, fontFamily: 'JetBrains Mono, monospace' }}
              tickLine={false} axisLine={{ stroke: '#1e293b' }} width={24}
              label={{ value: 'arousal', angle: -90, position: 'insideLeft', fill: '#4b5563', fontSize: 8 }}
            />
            <ReferenceLine x={0}   stroke="#1e293b" strokeWidth={1} />
            <ReferenceLine y={0.5} stroke="#1e293b" strokeWidth={1} />
            <Tooltip
              cursor={false}
              contentStyle={{ background: '#0a0a12', border: '1px solid #1e293b', borderRadius: 4, fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
            />
            {/* Trail dots */}
            {trailPoints.map((pt, i) => (
              <Scatter
                key={i}
                data={[pt]}
                fill={`rgba(0, 247, 255, ${pt.opacity})`}
                r={3}
              />
            ))}
            {/* Current */}
            <Scatter
              data={currentPoint}
              fill="#00f7ff"
              r={6}
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
