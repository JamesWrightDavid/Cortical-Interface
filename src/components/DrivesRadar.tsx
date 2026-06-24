import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
} from 'recharts'
import type { Drives } from '../types/BrainState'

const DRIVE_LABELS: Record<keyof Drives, string> = {
  energy_budget: 'Energy',
  social:        'Social',
  curiosity:     'Curiosity',
  uncertainty:   'Uncertainty',
  error_rate:    'Error Rate',
}

interface Props {
  drives: Drives
}

export default function DrivesRadar({ drives }: Props) {
  const data = (Object.keys(DRIVE_LABELS) as Array<keyof Drives>).map(key => ({
    subject: DRIVE_LABELS[key],
    value:   Math.round((drives[key] as number) * 100),
    fullMark: 100,
  }))

  return (
    <div className="flex flex-col h-full">
      <div className="text-[10px] text-gray-500 font-mono px-2 pt-2 uppercase tracking-widest">
        Drives
      </div>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 16 }}>
            <PolarGrid stroke="#1e293b" />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fill: '#6b7280', fontSize: 9, fontFamily: 'JetBrains Mono, monospace' }}
            />
            <Radar
              name="drives"
              dataKey="value"
              stroke="#00f7ff"
              fill="#00f7ff"
              fillOpacity={0.15}
              strokeWidth={1.5}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
