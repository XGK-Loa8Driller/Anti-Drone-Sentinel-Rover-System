import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { GlitchText } from '../common/GlitchText'

const BOOT_LOG = [
  'Establishing secure uplink',
  'Loading vision module (YOLOv8-n)',
  'Calibrating pan-tilt gimbal',
  'Initializing laser targeting array',
  'Verifying rover chassis telemetry',
  'Loading threat classification models',
  'Syncing rover clock',
]

const LINE_INTERVAL_MS = 340
const HOLD_AFTER_LOG_MS = 550

interface BootSequenceProps {
  onComplete: () => void
}

export function BootSequence({ onComplete }: BootSequenceProps) {
  const [visibleCount, setVisibleCount] = useState(0)

  useEffect(() => {
    if (visibleCount >= BOOT_LOG.length) {
      const timeout = window.setTimeout(onComplete, HOLD_AFTER_LOG_MS)
      return () => window.clearTimeout(timeout)
    }
    const timeout = window.setTimeout(() => setVisibleCount((c) => c + 1), LINE_INTERVAL_MS)
    return () => window.clearTimeout(timeout)
  }, [visibleCount, onComplete])

  const progress = Math.round((visibleCount / BOOT_LOG.length) * 100)
  const ready = visibleCount >= BOOT_LOG.length

  return (
    <div className="bg-grid relative flex h-svh w-full flex-col items-center justify-center gap-10 bg-void px-6">
      <div className="animate-flicker absolute inset-0 bg-noise opacity-30" />

      <div className="relative flex flex-col items-center gap-4">
        <BootMark />
        <GlitchText
          as="h1"
          text="SENTINEL ROVER SYSTEM"
          durationMs={1000}
          className="text-glow-cyan text-center font-display text-2xl font-bold tracking-[0.35em] text-cyan sm:text-4xl"
        />
        <p className="font-mono text-xs tracking-[0.4em] text-cyan-dim">
          ANTI-DRONE DEFENSE PLATFORM
        </p>
      </div>

      <div className="relative w-full max-w-md">
        <div className="mb-2 flex items-center justify-between font-mono text-[11px] tracking-[0.2em] text-cyan-dim">
          <span>SYSTEM INITIALIZING</span>
          <span className="text-cyan">{progress}%</span>
        </div>
        <div className="h-1 w-full overflow-hidden border border-panel-line bg-panel">
          <motion.div
            className="h-full bg-cyan"
            style={{ boxShadow: '0 0 8px #35e6ff' }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: 'linear', duration: 0.15 }}
          />
        </div>

        <ul className="mt-4 h-40 space-y-1.5 overflow-hidden font-mono text-[12px]">
          {BOOT_LOG.slice(0, visibleCount).map((line) => (
            <motion.li
              key={line}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
              className="flex items-center justify-between gap-3 text-cyan-dim"
            >
              <span>
                <span className="text-cyan/60">{'>'} </span>
                {line}
              </span>
              <span className="shrink-0 text-green">OK</span>
            </motion.li>
          ))}
          {ready ? (
            <motion.li
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-glow-cyan pt-1 font-display text-[13px] font-bold tracking-[0.2em] text-cyan"
            >
              SENTINEL ROVER SYSTEM READY
            </motion.li>
          ) : null}
        </ul>
      </div>
    </div>
  )
}

function BootMark() {
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <motion.circle
        cx="28"
        cy="28"
        r="24"
        stroke="#35e6ff"
        strokeWidth="1.5"
        strokeDasharray="4 4"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1, rotate: 360 }}
        transition={{ pathLength: { duration: 1 }, rotate: { duration: 8, repeat: Infinity, ease: 'linear' } }}
        style={{ transformOrigin: '28px 28px' }}
      />
      <motion.path
        d="M28 10V22M28 34V46M10 28H22M34 28H46"
        stroke="#35e6ff"
        strokeWidth="2"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.3 }}
      />
      <motion.circle
        cx="28"
        cy="28"
        r="5"
        stroke="#35e6ff"
        strokeWidth="2"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.9 }}
        style={{ transformOrigin: '28px 28px' }}
      />
    </svg>
  )
}
