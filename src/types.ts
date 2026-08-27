export type ConfidenceTier = 'tracking' | 'acquiring' | 'locked'

export type OperatingMode = 'AUTO' | 'MANUAL'

export interface Detection {
  id: string
  /** normalized 0-1 bounding box, top-left origin */
  x: number
  y: number
  w: number
  h: number
  /** 0-100 */
  confidence: number
  distanceM: number
  tier: ConfidenceTier
}

/**
 * Shape produced by the live feed source — currently `useSentinelFeed`
 * (mock data). Swapping to a real backend means writing a hook with this
 * same return shape backed by a WebSocket instead of the interval-driven
 * simulation. Everything downstream (Dashboard, threat engine, HUD) only
 * depends on this interface.
 */
export interface SentinelFeedState {
  connected: boolean
  fps: number
  frameTimestamp: number
  detections: Detection[]
  battery: number
  signal: number
}

export interface FireEvent {
  id: string
  targetId: string
  confidence: number
  distanceM: number
  timestamp: number
  mode: OperatingMode
}

export interface CaptureEvent {
  id: string
  targetId: string
  confidence: number
  distanceM: number
  timestamp: number
  tier: ConfidenceTier
}
