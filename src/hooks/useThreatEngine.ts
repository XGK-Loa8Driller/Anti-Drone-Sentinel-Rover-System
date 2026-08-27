import { useCallback, useEffect, useRef, useState } from 'react'
import type { CaptureEvent, Detection, FireEvent, OperatingMode } from '../types'

const LOG_LIMIT = 40
const AUTO_FIRE_THRESHOLD = 80

interface ThreatEngineOptions {
  detections: Detection[]
  mode: OperatingMode
  armed: boolean
  captureThreshold: number
}

interface ThreatEngineResult {
  primaryTarget: Detection | null
  captures: CaptureEvent[]
  fireEvents: FireEvent[]
  triggerManualFire: () => void
}

let captureCounter = 0
let fireCounter = 0

/**
 * Watches the live detection stream for threshold crossings and produces
 * the capture gallery + fire event log. Rising-edge detection (via
 * `prevConfidenceRef`) means a target only triggers a capture/fire once
 * per crossing, not on every tick it stays above the line.
 */
export function useThreatEngine({
  detections,
  mode,
  armed,
  captureThreshold,
}: ThreatEngineOptions): ThreatEngineResult {
  const prevConfidenceRef = useRef<Map<string, number>>(new Map())
  const [captures, setCaptures] = useState<CaptureEvent[]>([])
  const [fireEvents, setFireEvents] = useState<FireEvent[]>([])

  const primaryTarget =
    detections.length === 0
      ? null
      : detections.reduce((best, d) => (d.confidence > best.confidence ? d : best))

  useEffect(() => {
    const prev = prevConfidenceRef.current
    const seen = new Set<string>()
    const newCaptures: CaptureEvent[] = []
    const newFires: FireEvent[] = []

    for (const detection of detections) {
      seen.add(detection.id)
      const previousConfidence = prev.get(detection.id) ?? 0

      if (previousConfidence < captureThreshold && detection.confidence >= captureThreshold) {
        captureCounter += 1
        newCaptures.push({
          id: `cap-${captureCounter.toString(36).padStart(4, '0')}`,
          targetId: detection.id,
          confidence: detection.confidence,
          distanceM: detection.distanceM,
          timestamp: Date.now(),
          tier: detection.tier,
        })
      }

      if (
        mode === 'AUTO' &&
        armed &&
        previousConfidence < AUTO_FIRE_THRESHOLD &&
        detection.confidence >= AUTO_FIRE_THRESHOLD
      ) {
        fireCounter += 1
        newFires.push({
          id: `fire-${fireCounter.toString(36).padStart(4, '0')}`,
          targetId: detection.id,
          confidence: detection.confidence,
          distanceM: detection.distanceM,
          timestamp: Date.now(),
          mode: 'AUTO',
        })
      }

      prev.set(detection.id, detection.confidence)
    }

    for (const id of prev.keys()) {
      if (!seen.has(id)) prev.delete(id)
    }

    if (newCaptures.length > 0) {
      setCaptures((current) => [...newCaptures, ...current].slice(0, LOG_LIMIT))
    }
    if (newFires.length > 0) {
      setFireEvents((current) => [...newFires, ...current].slice(0, LOG_LIMIT))
    }
    // detections is a fresh array every tick from the feed hook, so this
    // effect intentionally runs every frame to catch threshold crossings.
  }, [detections, mode, armed, captureThreshold])

  const triggerManualFire = useCallback(() => {
    if (!primaryTarget) return
    fireCounter += 1
    setFireEvents((current) =>
      [
        {
          id: `fire-${fireCounter.toString(36).padStart(4, '0')}`,
          targetId: primaryTarget.id,
          confidence: primaryTarget.confidence,
          distanceM: primaryTarget.distanceM,
          timestamp: Date.now(),
          mode: 'MANUAL' as OperatingMode,
        },
        ...current,
      ].slice(0, LOG_LIMIT),
    )
  }, [primaryTarget])

  return { primaryTarget, captures, fireEvents, triggerManualFire }
}
