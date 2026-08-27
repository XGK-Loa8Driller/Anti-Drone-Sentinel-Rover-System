interface ReadoutProps {
  label: string
  value: string
  className?: string
  valueClassName?: string
}

/** Small "LABEL: value" HUD text chip, used across overlays and the status strip. */
export function Readout({ label, value, className = '', valueClassName = '' }: ReadoutProps) {
  return (
    <div className={`flex items-baseline gap-1.5 font-mono text-[11px] ${className}`}>
      <span className="tracking-[0.2em] text-cyan-dim">{label}</span>
      <span className={`font-semibold text-cyan text-glow-cyan ${valueClassName}`}>{value}</span>
    </div>
  )
}
