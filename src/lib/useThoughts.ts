import { useState, useEffect } from 'react'
import type { ThoughtLine } from '../types/TickRecord'
import { FIXTURE_THOUGHTS } from './fixtures'

const MAX_THOUGHTS = 200
const FIXTURE_INTERVAL_MS = 2_000

export function useThoughts(): ThoughtLine[] {
  const [thoughts, setThoughts] = useState<ThoughtLine[]>([])

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_BASE

    function push(t: ThoughtLine) {
      setThoughts(prev => [...prev.slice(-(MAX_THOUGHTS - 1)), t])
    }

    if (!apiBase) {
      let idx = 0
      const id = setInterval(() => {
        if (idx < FIXTURE_THOUGHTS.length) {
          push(FIXTURE_THOUGHTS[idx])
          idx++
        } else {
          idx = 0
        }
      }, FIXTURE_INTERVAL_MS)
      return () => clearInterval(id)
    }

    const url = `${apiBase}/api/stream/thoughts`
    const es = new EventSource(url)

    es.onmessage = (e) => {
      try {
        push(JSON.parse(e.data) as ThoughtLine)
      } catch {
        // ignore
      }
    }

    return () => es.close()
  }, [])

  return thoughts
}
