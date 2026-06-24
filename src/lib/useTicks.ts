import { useState, useEffect, useRef } from 'react'
import type { BrainState } from '../types/BrainState'
import type { RawTickRecord } from '../types/TickRecord'
import { tickToBrainState } from './brainState'
import { FIXTURE_TICKS } from './fixtures'

export type Liveness = 'live' | 'stale' | 'dormant' | 'no-data'

export interface TicksState {
  ticks: BrainState[]
  latest: BrainState | null
  liveness: Liveness
}

const MAX_TICKS = 60
const STALE_MS = 30_000
const FIXTURE_INTERVAL_MS = 4_000

function computeLiveness(latest: BrainState | null): Liveness {
  if (!latest) return 'no-data'
  if (latest.s0.dormant) return 'dormant'
  const ageMs = Date.now() - latest.ts * 1000
  return ageMs > STALE_MS ? 'stale' : 'live'
}

export function useTicks(): TicksState {
  const [ticks, setTicks] = useState<BrainState[]>([])
  const [latest, setLatest] = useState<BrainState | null>(null)
  const [liveness, setLiveness] = useState<Liveness>('no-data')
  const fixtureIdxRef = useRef(0)

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_BASE

    function push(raw: RawTickRecord) {
      const bs = tickToBrainState(raw)
      setTicks(prev => [...prev.slice(-(MAX_TICKS - 1)), bs])
      setLatest(bs)
      setLiveness(computeLiveness(bs))
    }

    if (!apiBase) {
      // Fixture replay — advance one tick per interval
      const id = setInterval(() => {
        const idx = fixtureIdxRef.current % FIXTURE_TICKS.length
        fixtureIdxRef.current = idx + 1
        push(FIXTURE_TICKS[idx])
      }, FIXTURE_INTERVAL_MS)
      // Seed with first tick immediately
      push(FIXTURE_TICKS[0])
      fixtureIdxRef.current = 1
      return () => clearInterval(id)
    }

    const url = `${apiBase}/api/stream/ticks`
    const es = new EventSource(url)

    es.onmessage = (e) => {
      try {
        push(JSON.parse(e.data) as RawTickRecord)
      } catch {
        // ignore malformed frames
      }
    }

    es.onerror = () => {
      setLiveness(prev => prev === 'live' ? 'stale' : prev)
    }

    // Staleness checker
    const stalenessId = setInterval(() => {
      setLatest(prev => {
        setLiveness(computeLiveness(prev))
        return prev
      })
    }, 5_000)

    return () => {
      es.close()
      clearInterval(stalenessId)
    }
  }, [])

  return { ticks, latest, liveness }
}
