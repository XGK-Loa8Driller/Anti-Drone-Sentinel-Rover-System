import { useEffect, useRef, useState } from 'react'
import { Line, LineChart, ResponsiveContainer, YAxis } from 'recharts'
import type { Detection, FireEvent } from '../../types'
import { Panel } from '../common/Panel'
import { ArmSwitch } from '../common/Toggles'

interface TargetingStatusPanelProps {
  armed: boolean
  onArmedChange: (armed: boolean) => void
  primaryTarget: Detection | null
  fireEvents: FireEvent[]
}

interface HistoryPoint {
  i: number
  confidence: number
}

const HISTORY_LEN = 40

export function TargetingStatusPanel({
  armed,
  onArmedChange,
  primaryTarget,
  fireEvents,
}: TargetingStatusPanelProps) {
  const [history, setHistory] = useState<HistoryPoint[]>([])
  const counterRef = useRef(0)

  useEffect(() => {
    counterRef.current += 1
    setHistory((prev) =>
      [...prev, { i: counterRef.current, confidence: primaryTarget?.confidence ?? 0 }].slice(
        -HISTORY_LEN,
      ),
    )
  }, [primaryTarget?.confidence])

  return (
    <Panel
      title="TARGETING STATUS"
      eyebrow="THREAT ENGINE"
      accent={primaryTarget?.tier === 'locked' ? 'red' : 'cyan'}
      bodyClassName="flex flex-col gap-3 p-3"
    >
      <ArmSwitch armed={armed} onChange={onArmedChange} />

      <div className="h-16 w-full">
        {primaryTarget ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history}>
              <YAxis domain={[0, 100]} hide />
              <Line
                type="monotone"
                dataKey="confidence"
                stroke="#35e6ff"
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-[10px] tracking-widest text-cyan-dim">
            NO ACTIVE TARGET
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto border-t border-panel-line pt-2">
        <div className="mb-1 font-mono text-[9px] tracking-widest text-cyan-dim">EVENT LOG</div>
        {fireEvents.length === 0 ? (
          <p className="font-mono text-[10px] text-cyan-dim/70">No fire events.</p>
        ) : (
          <ul className="space-y-1">
            {fireEvents.slice(0, 12).map((event) => (
              <li key={event.id} className="font-mono text-[10px] leading-tight">
                <span className={event.mode === 'AUTO' ? 'text-red' : 'text-amber'}>
                  {event.mode}-FIRE
                </span>{' '}
                <span className="text-cyan-dim">
                  {event.targetId} — {event.confidence}% — {event.distanceM.toFixed(1)}m
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Panel>
  )
}
