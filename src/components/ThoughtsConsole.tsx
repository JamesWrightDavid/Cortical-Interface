import { useEffect, useRef, useState } from 'react'
import type { ThoughtLine } from '../types/TickRecord'

const KIND_COLOR: Record<ThoughtLine['kind'], string> = {
  observation:  'text-gray-400',
  deliberation: 'text-green-400',
  rest:         'text-blue-400',
  error:        'text-red-400',
  escalation:   'text-amber-400',
}

const KIND_PREFIX: Record<ThoughtLine['kind'], string> = {
  observation:  '○',
  deliberation: '◆',
  rest:         '~',
  error:        '✗',
  escalation:   '▲',
}

interface Props {
  thoughts: ThoughtLine[]
}

export default function ThoughtsConsole({ thoughts }: Props) {
  const bottomRef    = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [filter, setFilter]   = useState('')
  const [stickToBottom, setStickToBottom] = useState(true)

  const filtered = filter
    ? thoughts.filter(t =>
        t.text.toLowerCase().includes(filter.toLowerCase()) ||
        t.kind.includes(filter.toLowerCase())
      )
    : thoughts

  useEffect(() => {
    if (stickToBottom && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [thoughts, stickToBottom])

  function onScroll() {
    const el = containerRef.current
    if (!el) return
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 24
    setStickToBottom(atBottom)
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="flex items-center gap-3 px-3 py-1.5 border-b border-cyan-500/10 shrink-0">
        <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">Thoughts</span>
        <input
          type="text"
          value={filter}
          onChange={e => setFilter(e.target.value)}
          placeholder="filter…"
          className="ml-auto bg-transparent border border-gray-700/50 rounded px-2 py-0.5 text-[10px] font-mono text-gray-400 outline-none focus:border-cyan-500/40 w-40"
        />
        {!stickToBottom && (
          <button
            onClick={() => { setStickToBottom(true); bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }}
            className="text-[10px] font-mono text-cyan-500 hover:text-cyan-300 px-2 py-0.5 border border-cyan-500/20 rounded"
          >
            ↓ bottom
          </button>
        )}
      </div>

      {/* Log */}
      <div
        ref={containerRef}
        onScroll={onScroll}
        className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5 font-mono text-[11px]"
      >
        {filtered.map((t, i) => (
          <div key={i} className={`flex gap-2 leading-5 ${KIND_COLOR[t.kind]}`}>
            <span className="shrink-0 w-4 text-center opacity-60">{KIND_PREFIX[t.kind]}</span>
            <span className="text-gray-600 shrink-0 w-[38px]">
              {t.tick != null ? `#${t.tick}` : ''}
            </span>
            <span>{t.text}</span>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-gray-700 italic">no thoughts yet…</div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
