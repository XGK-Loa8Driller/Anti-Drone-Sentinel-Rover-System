import type { ReactNode } from 'react'

type Accent = 'cyan' | 'amber' | 'red'

const ACCENT_BORDER: Record<Accent, string> = {
  cyan: 'border-cyan/70',
  amber: 'border-amber/70',
  red: 'border-red/70',
}

const ACCENT_TEXT: Record<Accent, string> = {
  cyan: 'text-cyan text-glow-cyan',
  amber: 'text-amber text-glow-amber',
  red: 'text-red text-glow-red',
}

interface PanelProps {
  title?: string
  eyebrow?: string
  accent?: Accent
  headerRight?: ReactNode
  className?: string
  bodyClassName?: string
  children: ReactNode
}

/** Corner-bracket HUD frame used for every panel in the dashboard. */
export function CornerBrackets({ accent = 'cyan' }: { accent?: Accent }) {
  const base = `pointer-events-none absolute h-3 w-3 ${ACCENT_BORDER[accent]}`
  return (
    <>
      <span className={`${base} left-0 top-0 border-l-2 border-t-2`} />
      <span className={`${base} right-0 top-0 border-r-2 border-t-2`} />
      <span className={`${base} bottom-0 left-0 border-b-2 border-l-2`} />
      <span className={`${base} bottom-0 right-0 border-b-2 border-r-2`} />
    </>
  )
}

export function Panel({
  title,
  eyebrow,
  accent = 'cyan',
  headerRight,
  className = '',
  bodyClassName = '',
  children,
}: PanelProps) {
  return (
    <div
      className={`relative flex flex-col border border-panel-line bg-panel/80 backdrop-blur-sm ${className}`}
    >
      <CornerBrackets accent={accent} />
      {title ? (
        <div className="flex items-center justify-between gap-3 border-b border-panel-line px-4 py-2.5">
          <div className="min-w-0">
            {eyebrow ? (
              <div className="font-mono text-[10px] tracking-[0.25em] text-cyan-dim/80">
                {eyebrow}
              </div>
            ) : null}
            <h2
              className={`truncate font-display text-xs font-semibold tracking-[0.15em] ${ACCENT_TEXT[accent]}`}
            >
              {title}
            </h2>
          </div>
          {headerRight ? <div className="shrink-0">{headerRight}</div> : null}
        </div>
      ) : null}
      <div className={`min-h-0 flex-1 ${bodyClassName}`}>{children}</div>
    </div>
  )
}
