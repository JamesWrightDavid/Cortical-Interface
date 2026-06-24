import { useRef, useEffect } from 'react'
import type { EEGBands } from '../types/BrainState'

const BANDS: Array<{ key: keyof EEGBands; label: string; color: string }> = [
  { key: 'delta', label: 'δ', color: '#6e00ff' },
  { key: 'theta', label: 'θ', color: '#00b4ff' },
  { key: 'alpha', label: 'α', color: '#00ffd5' },
  { key: 'beta',  label: 'β', color: '#c0ff00' },
  { key: 'gamma', label: 'γ', color: '#ff00f7' },
]

const HEIGHT = 100
const HALF   = HEIGHT / 2

interface Props {
  eeg: EEGBands
}

export default function EEGStrip({ eeg }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const eegRef    = useRef<EEGBands>(eeg)
  const bufRef    = useRef<Map<string, Float32Array>>(new Map())
  const headRef   = useRef(0)
  const rafRef    = useRef<number>(0)

  useEffect(() => { eegRef.current = eeg }, [eeg])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.offsetWidth || 800
    canvas.width  = W
    canvas.height = HEIGHT

    for (const b of BANDS) {
      bufRef.current.set(b.key, new Float32Array(W))
    }

    let head = 0

    function draw() {
      if (!canvas || !ctx) return
      const w = canvas.width

      // Shift existing pixels left by 1
      const imageData = ctx.getImageData(1, 0, w - 1, HEIGHT)
      ctx.putImageData(imageData, 0, 0)

      // Clear rightmost column
      ctx.clearRect(w - 1, 0, 1, HEIGHT)

      // Write new sample for each band
      const bands = eegRef.current
      for (const b of BANDS) {
        const buf = bufRef.current.get(b.key)!
        buf[head % w] = bands[b.key]
      }

      // Draw new column for each band
      for (let bi = 0; bi < BANDS.length; bi++) {
        const b = BANDS[bi]
        const v = eegRef.current[b.key]
        const prev = head > 0 ? (bufRef.current.get(b.key)![(head - 1 + w) % w]) : v

        const y0 = HALF - prev * HALF * 0.9
        const y1 = HALF - v   * HALF * 0.9

        ctx.beginPath()
        ctx.moveTo(w - 2, y0)
        ctx.lineTo(w - 1, y1)
        ctx.strokeStyle = b.color
        ctx.lineWidth = 1.5
        ctx.shadowColor = b.color
        ctx.shadowBlur = 4
        ctx.stroke()
      }
      ctx.shadowBlur = 0

      head++
      headRef.current = head
      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  return (
    <div className="flex flex-col w-full">
      <canvas
        ref={canvasRef}
        className="w-full"
        style={{ height: HEIGHT, background: 'transparent', display: 'block' }}
      />
      <div className="flex items-center gap-4 px-2 py-1">
        <span className="text-[9px] text-gray-600 font-mono italic">
          derived cognitive indicators — not measured neural signals
        </span>
        <div className="flex gap-3 ml-auto">
          {BANDS.map(b => (
            <span key={b.key} className="text-[10px] font-mono flex items-center gap-1">
              <span style={{ color: b.color }}>{b.label}</span>
              <span className="text-gray-600">{b.label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
