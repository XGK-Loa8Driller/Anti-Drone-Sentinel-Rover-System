import { useEffect, useRef, useState } from 'react'
import type { ConfidenceTier, Detection, SentinelFeedState } from '../types'

/**
 * Mock live-feed generator. This is the ONLY file that needs to change to
 * go from demo mode to a real rover: swap the body of this hook for a
 * WebSocket client that parses incoming frames/detections into the same
 * `SentinelFeedState` shape and every consumer (Dashboard, threat engine,
 * HUD) keeps working unmodified.
 */

const TICK_MS = 150
const MAX_TARGETS = 3
const EDGE_MARGIN = 0.03

function tierFor(confidence: number): ConfidenceTier {
  if (confidence >= 80) return 'locked'
  if (confidence >= 50) return 'acquiring'
  return 'tracking'
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

let idCounter = 0
function nextTargetId() {
  idCounter += 1
  return `trk-${idCounter.toString(36).padStart(4, '0')}`
}

interface SimTarget {
  id: string
  x: number
  y: number
  w: number
  h: number
  vx: number
  vy: number
  confidence: number
  confidenceBias: number
  distanceM: number
  ttl: number
}

function spawnTarget(): SimTarget {
  const w = 0.09 + Math.random() * 0.08
  const h = w * (0.7 + Math.random() * 0.4)
  return {
    id: nextTargetId(),
    x: clamp(Math.random(), EDGE_MARGIN, 1 - EDGE_MARGIN - w),
    y: clamp(Math.random() * 0.55, 0.06, 0.6),
    w,
    h,
    vx: (Math.random() - 0.5) * 0.012,
    vy: (Math.random() - 0.5) * 0.007,
    confidence: 8 + Math.random() * 20,
    confidenceBias: Math.random() < 0.65 ? 1 : -1,
    distanceM: 8 + Math.random() * 30,
    ttl: 70 + Math.random() * 160,
  }
}

const initialFeedState: SentinelFeedState = {
  connected: true,
  fps: 29,
  frameTimestamp: Date.now(),
  detections: [],
  battery: 91,
  signal: 96,
}

export function useSentinelFeed(): SentinelFeedState {
  const targetsRef = useRef<SimTarget[]>([])
  const tickRef = useRef(0)
  const [state, setState] = useState<SentinelFeedState>(initialFeedState)

  useEffect(() => {
    const interval = window.setInterval(() => {
      tickRef.current += 1
      const targets = targetsRef.current

      if (targets.length < MAX_TARGETS && Math.random() < 0.045) {
        targets.push(spawnTarget())
      }

      for (const target of targets) {
        target.x = clamp(target.x + target.vx, EDGE_MARGIN, 1 - EDGE_MARGIN - target.w)
        target.y = clamp(target.y + target.vy, 0.04, 0.92 - target.h)
        if (target.x <= EDGE_MARGIN || target.x >= 1 - EDGE_MARGIN - target.w) {
          target.vx *= -1
        }
        if (target.y <= 0.04 || target.y >= 0.92 - target.h) {
          target.vy *= -1
        }

        if (Math.random() < 0.03) target.confidenceBias *= -1
        target.confidence = clamp(
          target.confidence + target.confidenceBias * (1.5 + Math.random() * 3),
          2,
          99,
        )

        target.distanceM = clamp(target.distanceM + (Math.random() - 0.5) * 1.2, 3, 48)
        target.ttl -= 1
      }

      targetsRef.current = targets.filter((target) => target.ttl > 0)

      const detections: Detection[] = targetsRef.current.map((target) => ({
        id: target.id,
        x: target.x,
        y: target.y,
        w: target.w,
        h: target.h,
        confidence: Math.round(target.confidence),
        distanceM: Math.round(target.distanceM * 10) / 10,
        tier: tierFor(target.confidence),
      }))

      setState((prev) => ({
        connected: true,
        fps: clamp(
          Math.round(28 + Math.sin(tickRef.current / 7) * 2 + (Math.random() - 0.5) * 2),
          22,
          31,
        ),
        frameTimestamp: Date.now(),
        detections,
        battery: clamp(prev.battery - 0.008, 55, 100),
        signal: clamp(Math.round(94 + (Math.random() - 0.5) * 8), 70, 100),
      }))
    }, TICK_MS)

    return () => window.clearInterval(interval)
  }, [])

  return state
}
