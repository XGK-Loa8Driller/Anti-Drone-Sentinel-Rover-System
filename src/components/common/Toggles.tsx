import { motion } from 'framer-motion'
import type { OperatingMode } from '../../types'

interface ModeToggleProps {
  mode: OperatingMode
  onChange: (mode: OperatingMode) => void
}

/** Segmented AUTO / MANUAL pill switch. */
export function ModeToggle({ mode, onChange }: ModeToggleProps) {
  return (
    <div className="relative flex rounded-sm border border-panel-line bg-void p-0.5 font-display text-[11px] font-semibold tracking-widest">
      {(['AUTO', 'MANUAL'] as const).map((option) => {
        const active = mode === option
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={`relative z-10 px-3.5 py-1.5 transition-colors ${
              active ? 'text-void' : 'text-cyan-dim hover:text-cyan'
            }`}
          >
            {active ? (
              <motion.span
                layoutId="mode-toggle-pill"
                className={`absolute inset-0 -z-10 rounded-[1px] ${
                  option === 'AUTO' ? 'bg-cyan' : 'bg-amber'
                }`}
                transition={{ type: 'spring', stiffness: 500, damping: 34 }}
              />
            ) : null}
            {option}
          </button>
        )
      })}
    </div>
  )
}

interface ArmSwitchProps {
  armed: boolean
  onChange: (armed: boolean) => void
}

/** ARMED / SAFE kill-switch for auto-fire. */
export function ArmSwitch({ armed, onChange }: ArmSwitchProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!armed)}
      className={`flex items-center gap-2 rounded-sm border px-3 py-1.5 font-display text-[11px] font-bold tracking-widest transition-colors ${
        armed
          ? 'border-red/70 bg-red/10 text-red text-glow-red'
          : 'border-green/50 bg-green/5 text-green'
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${armed ? 'bg-red animate-pulse-ring' : 'bg-green'}`}
        style={{ boxShadow: armed ? '0 0 6px #ff3b4a' : '0 0 6px #26f0a3' }}
      />
      AUTO-FIRE: {armed ? 'ARMED' : 'SAFE'}
    </button>
  )
}
