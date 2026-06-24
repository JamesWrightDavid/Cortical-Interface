import { useTicks } from './lib/useTicks'
import { useThoughts } from './lib/useThoughts'
import StatusBar from './components/StatusBar'
import BrainPanel from './components/BrainPanel'
import EEGStrip from './components/EEGStrip'
import EndocrinePanel from './components/EndocrinePanel'
import DrivesRadar from './components/DrivesRadar'
import AffectPlot from './components/AffectPlot'
import ThoughtsConsole from './components/ThoughtsConsole'
import { EMPTY_BRAIN_STATE } from './lib/brainState'

export default function App() {
  const { ticks, latest, liveness } = useTicks()
  const thoughts = useThoughts()
  const state = latest ?? EMPTY_BRAIN_STATE

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#050508] text-gray-200">
      {/* Status bar */}
      <StatusBar latest={latest} liveness={liveness} />

      {/* Main body */}
      <div className="flex flex-1 min-h-0 gap-2 p-2">

        {/* Left column: brain + EEG */}
        <div className="flex flex-col flex-1 min-w-0 gap-2">

          {/* Brain panel */}
          <div className="panel flex-1 min-h-0 overflow-hidden">
            <BrainPanel state={state} />
          </div>

          {/* EEG strip */}
          <div className="panel px-2 py-1 shrink-0">
            <EEGStrip eeg={state.eeg} />
          </div>

          {/* Thoughts console */}
          <div className="panel shrink-0" style={{ height: 180 }}>
            <ThoughtsConsole thoughts={thoughts} />
          </div>
        </div>

        {/* Right sidebar */}
        <div className="flex flex-col gap-2 shrink-0" style={{ width: 280 }}>
          <div className="panel flex-1 min-h-0 overflow-hidden">
            <EndocrinePanel neuro={state.neuro} />
          </div>
          <div className="panel flex-1 min-h-0 overflow-hidden">
            <DrivesRadar drives={state.drives} />
          </div>
          <div className="panel flex-1 min-h-0 overflow-hidden">
            <AffectPlot ticks={ticks} />
          </div>
        </div>
      </div>
    </div>
  )
}
