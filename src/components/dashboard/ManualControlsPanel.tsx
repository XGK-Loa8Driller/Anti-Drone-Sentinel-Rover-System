import { useEffect, useRef, useState } from 'react'
import type { OperatingMode } from '../../types'
import { ModeToggle } from '../common/Toggles'
import { Panel } from '../common/Panel'

interface ManualControlsPanelProps {
  mode: OperatingMode
  onModeChange: (mode: OperatingMode) => void
  onManualFire: () => void
  hasTarget: boolean
}

type Direction = 'up' | 'down' | 'left' | 'right'

const DIRECTION_KEYS: Record<string, Direction> = {
  ArrowUp: 'up',
  w: 'up',
  W: 'up',
  ArrowDown: 'down',
  s: 'down',
  S: 'down',
  ArrowLeft: 'left',
  a: 'left',
  A: 'left',
  ArrowRight: 'right',
  d: 'right',
  D: 'right',
}

const FIRE_HOLD_MS = 650

export function ManualControlsPanel({ mode, onModeChange, onManualFire, hasTarget }: ManualControlsPanelProps) {
  const [pressed, setPressed] = useState<Set<Direction>>(new Set())
  const [speed, setSpeed] = useState(0)
  const [pan, setPan] = useState(0)
  const [tilt, setTilt] = useState(0)
  const [chargeProgress, setChargeProgress] = useState(0)
  const chargeIntervalRef = useRef<number | null>(null)

  const manualEnabled = mode === 'MANUAL'

  useEffect(() => {
    const id = window.setInterval(() => {
      setSpeed((s) => {
        const target = pressed.size > 0 && manualEnabled ? 100 : 0
        const delta = target > s ? 8 : -6
        return Math.max(0, Math.min(100, s + delta))
      })
    }, 60)
    return () => window.clearInterval(id)
  }, [pressed, manualEnabled])

  useEffect(() => {
    if (!manualEnabled) setPressed(new Set())
  }, [manualEnabled])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const dir = DIRECTION_KEYS[e.key]
      if (!dir || !manualEnabled) return
      setPressed((prev) => new Set(prev).add(dir))
    }
    function handleKeyUp(e: KeyboardEvent) {
      const dir = DIRECTION_KEYS[e.key]
      if (!dir) return
      setPressed((prev) => {
        const next = new Set(prev)
        next.delete(dir)
        return next
      })
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [manualEnabled])

  function press(dir: Direction) {
    if (!manualEnabled) return
    setPressed((prev) => new Set(prev).add(dir))
  }
  function release(dir: Direction) {
    setPressed((prev) => {
      const next = new Set(prev)
      next.delete(dir)
      return next
    })
  }

  function startCharge() {
    if (!manualEnabled || !hasTarget || chargeIntervalRef.current) return
    const startedAt = Date.now()
    chargeIntervalRef.current = window.setInterval(() => {
      const progress = Math.min(100, ((Date.now() - startedAt) / FIRE_HOLD_MS) * 100)
      setChargeProgress(progress)
      if (progress >= 100) stopCharge(true)
    }, 30)
  }

  function stopCharge(fired: boolean) {
    if (chargeIntervalRef.current) {
      window.clearInterval(chargeIntervalRef.current)
      chargeIntervalRef.current = null
    }
    setChargeProgress(0)
    if (fired) onManualFire()
  }

  const circumference = 2 * Math.PI * 36

  return (
    <Panel
      title="MANUAL CONTROLS"
      eyebrow="ROVER / GIMBAL / WEAPON"
      accent="cyan"
      bodyClassName="grid grid-cols-3 gap-4 p-4"
    >
      <div className="flex flex-col items-center gap-2">
        <span className="font-mono text-[10px] tracking-widest text-cyan-dim">DRIVE</span>
        <div className="grid grid-cols-3 grid-rows-3 gap-1">
          <div />
          <DPadButton active={pressed.has('up')} disabled={!manualEnabled} onDown={() => press('up')} onUp={() => release('up')} label="▲" />
          <div />
          <DPadButton active={pressed.has('left')} disabled={!manualEnabled} onDown={() => press('left')} onUp={() => release('left')} label="◀" />
          <div className="flex items-center justify-center font-mono text-[9px] text-cyan-dim">
            {Math.round(speed)}%
          </div>
          <DPadButton active={pressed.has('right')} disabled={!manualEnabled} onDown={() => press('right')} onUp={() => release('right')} label="▶" />
          <div />
          <DPadButton active={pressed.has('down')} disabled={!manualEnabled} onDown={() => press('down')} onUp={() => release('down')} label="▼" />
          <div />
        </div>
        <div className="h-1 w-24 overflow-hidden border border-panel-line bg-void">
          <div
            className="h-full bg-cyan transition-[width]"
            style={{ width: `${speed}%`, boxShadow: '0 0 6px #35e6ff' }}
          />
        </div>
      </div>

      <div className="flex flex-col justify-center gap-3">
        <span className="text-center font-mono text-[10px] tracking-widest text-cyan-dim">LASER SERVO</span>
        <label className="flex flex-col gap-1">
          <span className="font-mono text-[10px] text-cyan-dim">PAN {pan}°</span>
          <input
            type="range"
            min={-180}
            max={180}
            value={pan}
            onChange={(e) => setPan(Number(e.target.value))}
            className="accent-cyan"
            disabled={!manualEnabled}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-mono text-[10px] text-cyan-dim">TILT {tilt}°</span>
          <input
            type="range"
            min={-45}
            max={45}
            value={tilt}
            onChange={(e) => setTilt(Number(e.target.value))}
            className="accent-cyan"
            disabled={!manualEnabled}
          />
        </label>
        <div className="flex justify-center">
          <ModeToggle mode={mode} onChange={onModeChange} />
        </div>
      </div>

      <div className="flex flex-col items-center justify-center gap-2">
        <span className="font-mono text-[10px] tracking-widest text-cyan-dim">WEAPON</span>
        <button
          type="button"
          disabled={!manualEnabled || !hasTarget}
          onPointerDown={startCharge}
          onPointerUp={() => stopCharge(false)}
          onPointerLeave={() => stopCharge(false)}
          className="relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-red/60 font-display text-xs font-bold tracking-widest text-red select-none disabled:cursor-not-allowed disabled:opacity-30"
          style={{ boxShadow: manualEnabled && hasTarget ? '0 0 16px rgba(255,59,74,0.35)' : undefined }}
        >
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 80 80">
            <circle
              cx="40"
              cy="40"
              r="36"
              fill="none"
              stroke="#ff3b4a"
              strokeWidth="3"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - chargeProgress / 100)}
              style={{ transition: 'stroke-dashoffset 30ms linear' }}
            />
          </svg>
          FIRE
        </button>
        <span className="font-mono text-[9px] text-cyan-dim">HOLD TO FIRE</span>
      </div>
    </Panel>
  )
}

interface DPadButtonProps {
  active: boolean
  disabled: boolean
  onDown: () => void
  onUp: () => void
  label: string
}

function DPadButton({ active, disabled, onDown, onUp, label }: DPadButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerLeave={onUp}
      className={`flex h-8 w-8 items-center justify-center border font-mono text-xs transition-colors select-none disabled:cursor-not-allowed disabled:opacity-30 ${
        active ? 'border-cyan bg-cyan/20 text-cyan' : 'border-panel-line text-cyan-dim hover:border-cyan/50 hover:text-cyan'
      }`}
    >
      {label}
    </button>
  )
}
