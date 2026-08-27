import { useEffect, useState } from 'react'
import type { OperatingMode } from '../../types'

interface StatusStripProps {
  connected: boolean
  battery: number
  signal: number
  mode: OperatingMode
  alert: boolean
  agentCode: string | null
  onLogout: () => void
}

export function StatusStrip({
  connected,
  battery,
  signal,
  mode,
  alert,
  agentCode,
  onLogout,
}: StatusStripProps) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className="flex h-11 shrink-0 items-center justify-between border-b border-panel-line bg-void px-4">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full"
            style={{
              background: connected ? '#26f0a3' : '#ff3b4a',
              boxShadow: connected ? '0 0 6px #26f0a3' : '0 0 6px #ff3b4a',
            }}
          />
          <span className="text-glow-cyan font-display text-[11px] font-bold tracking-[0.2em] text-cyan">
            SENTINEL
          </span>
        </div>
        <StripStat label="LINK" value={connected ? 'CONNECTED' : 'LOST'} tone={connected ? 'ok' : 'bad'} />
        <StripStat label="BATT" value={`${Math.round(battery)}%`} tone={battery < 30 ? 'bad' : 'ok'} />
        <StripStat label="SIGNAL" value={`${signal}%`} tone="ok" />
      </div>

      <div className="flex items-center gap-4">
        {alert ? (
          <span className="animate-blink-alert text-glow-red font-display text-[11px] font-bold tracking-[0.2em] text-red">
            ⚠ THREAT LOCKED
          </span>
        ) : null}
        <StripStat label="MODE" value={mode} tone={mode === 'AUTO' ? 'ok' : 'warn'} />
        <span className="font-mono text-[11px] text-cyan-dim">{now.toLocaleTimeString()}</span>
        {agentCode ? (
          <div className="flex items-center gap-2 border-l border-panel-line pl-4">
            <span className="font-mono text-[10px] text-cyan-dim">{agentCode}</span>
            <button
              type="button"
              onClick={onLogout}
              className="font-mono text-[10px] text-cyan-dim underline decoration-dotted underline-offset-2 hover:text-cyan"
            >
              LOGOUT
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

interface StripStatProps {
  label: string
  value: string
  tone: 'ok' | 'warn' | 'bad'
}

function StripStat({ label, value, tone }: StripStatProps) {
  const color = tone === 'ok' ? 'text-green' : tone === 'warn' ? 'text-amber' : 'text-red'
  return (
    <div className="flex items-baseline gap-1 font-mono text-[10px]">
      <span className="tracking-widest text-cyan-dim">{label}</span>
      <span className={`font-semibold ${color}`}>{value}</span>
    </div>
  )
}
