import { useEffect, useState } from 'react'
import { useSentinelFeed } from '../../hooks/useSentinelFeed'
import { useThreatEngine } from '../../hooks/useThreatEngine'
import type { OperatingMode } from '../../types'
import { DetectionLogPanel } from './DetectionLogPanel'
import { LiveFeedPanel } from './LiveFeedPanel'
import { ManualControlsPanel } from './ManualControlsPanel'
import { StatusStrip } from './StatusStrip'
import { TargetingStatusPanel } from './TargetingStatusPanel'

interface DashboardProps {
  agentCode: string | null
  onLogout: () => void
}

const FIRE_ANIMATION_MS = 420

export function Dashboard({ agentCode, onLogout }: DashboardProps) {
  const feed = useSentinelFeed()
  const [mode, setMode] = useState<OperatingMode>('AUTO')
  const [armed, setArmed] = useState(true)
  const [captureThreshold, setCaptureThreshold] = useState(60)
  const [firingTargetId, setFiringTargetId] = useState<string | null>(null)

  const { primaryTarget, captures, fireEvents, triggerManualFire } = useThreatEngine({
    detections: feed.detections,
    mode,
    armed,
    captureThreshold,
  })

  useEffect(() => {
    const latest = fireEvents[0]
    if (!latest) return
    setFiringTargetId(latest.targetId)
    const timeout = window.setTimeout(() => setFiringTargetId(null), FIRE_ANIMATION_MS)
    return () => window.clearTimeout(timeout)
  }, [fireEvents])

  return (
    <div className="flex h-svh w-full flex-col bg-void">
      <StatusStrip
        connected={feed.connected}
        battery={feed.battery}
        signal={feed.signal}
        mode={mode}
        alert={primaryTarget?.tier === 'locked'}
        agentCode={agentCode}
        onLogout={onLogout}
      />

      <div className="grid min-h-0 flex-1 grid-cols-[1fr_360px] grid-rows-[1fr_260px] gap-3 p-3">
        <LiveFeedPanel
          detections={feed.detections}
          primaryTarget={primaryTarget}
          fps={feed.fps}
          frameTimestamp={feed.frameTimestamp}
          firingTargetId={firingTargetId}
        />
        <DetectionLogPanel
          captures={captures}
          threshold={captureThreshold}
          onThresholdChange={setCaptureThreshold}
        />
        <ManualControlsPanel
          mode={mode}
          onModeChange={setMode}
          onManualFire={triggerManualFire}
          hasTarget={primaryTarget !== null}
        />
        <TargetingStatusPanel
          armed={armed}
          onArmedChange={setArmed}
          primaryTarget={primaryTarget}
          fireEvents={fireEvents}
        />
      </div>
    </div>
  )
}
