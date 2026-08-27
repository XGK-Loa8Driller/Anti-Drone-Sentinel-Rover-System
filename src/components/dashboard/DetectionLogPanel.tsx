import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import type { CaptureEvent, ConfidenceTier } from '../../types'
import { CornerBrackets, Panel } from '../common/Panel'

interface DetectionLogPanelProps {
  captures: CaptureEvent[]
  threshold: number
  onThresholdChange: (value: number) => void
}

const TIER_COLOR: Record<ConfidenceTier, string> = {
  tracking: '#3b82f6',
  acquiring: '#ffb020',
  locked: '#ff3b4a',
}

export function DetectionLogPanel({ captures, threshold, onThresholdChange }: DetectionLogPanelProps) {
  const [selected, setSelected] = useState<CaptureEvent | null>(null)

  return (
    <Panel
      title="DETECTION LOG"
      eyebrow={`CAPTURE ≥ ${threshold}%`}
      headerRight={
        <input
          type="range"
          min={30}
          max={95}
          step={5}
          value={threshold}
          onChange={(e) => onThresholdChange(Number(e.target.value))}
          className="accent-cyan h-1 w-20"
          aria-label="Capture confidence threshold"
        />
      }
      bodyClassName="overflow-y-auto p-2"
    >
      {captures.length === 0 ? (
        <div className="flex h-full items-center justify-center px-4 text-center font-mono text-[11px] text-cyan-dim">
          No captures yet — targets crossing {threshold}% confidence appear here.
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {captures.map((capture) => (
            <button
              key={capture.id}
              type="button"
              onClick={() => setSelected(capture)}
              className="group text-left"
            >
              <Thumbnail capture={capture} />
              <div className="mt-1 truncate font-mono text-[9px] text-cyan-dim">
                {new Date(capture.timestamp).toLocaleTimeString()}
              </div>
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {selected ? <CaptureModal capture={selected} onClose={() => setSelected(null)} /> : null}
      </AnimatePresence>
    </Panel>
  )
}

function Thumbnail({ capture }: { capture: CaptureEvent }) {
  const color = TIER_COLOR[capture.tier]
  return (
    <div
      className="relative flex aspect-square items-center justify-center overflow-hidden border bg-void transition-transform group-hover:scale-[1.03]"
      style={{ borderColor: color }}
    >
      <div className="bg-grid absolute inset-0 opacity-30" />
      <span className="relative font-display text-sm font-bold" style={{ color }}>
        {capture.confidence}%
      </span>
    </div>
  )
}

function CaptureModal({ capture, onClose }: { capture: CaptureEvent; onClose: () => void }) {
  const color = TIER_COLOR[capture.tier]
  const accent = capture.tier === 'locked' ? 'red' : capture.tier === 'acquiring' ? 'amber' : 'cyan'
  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="relative w-full max-w-sm border border-panel-line bg-panel p-4"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
      >
        <CornerBrackets accent={accent} />
        <div className="relative flex aspect-video items-center justify-center border bg-void" style={{ borderColor: color }}>
          <div className="bg-grid absolute inset-0 opacity-30" />
          <span className="relative font-display text-4xl font-bold" style={{ color }}>
            {capture.confidence}%
          </span>
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-2 font-mono text-[11px] text-cyan-dim">
          <div>
            <dt className="text-[9px] tracking-widest">TARGET</dt>
            <dd className="text-cyan">{capture.targetId}</dd>
          </div>
          <div>
            <dt className="text-[9px] tracking-widest">TIER</dt>
            <dd style={{ color }}>{capture.tier.toUpperCase()}</dd>
          </div>
          <div>
            <dt className="text-[9px] tracking-widest">DISTANCE</dt>
            <dd className="text-cyan">{capture.distanceM.toFixed(1)}m</dd>
          </div>
          <div>
            <dt className="text-[9px] tracking-widest">TIME</dt>
            <dd className="text-cyan">{new Date(capture.timestamp).toLocaleTimeString()}</dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full border border-cyan/50 py-1.5 font-mono text-[11px] tracking-widest text-cyan hover:bg-cyan/10"
        >
          CLOSE
        </button>
      </motion.div>
    </motion.div>
  )
}
