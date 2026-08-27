import { AnimatePresence, motion } from 'framer-motion'
import type { ConfidenceTier, Detection } from '../../types'
import { GlitchText } from '../common/GlitchText'
import { Panel } from '../common/Panel'
import { Readout } from '../common/Readout'

interface LiveFeedPanelProps {
  detections: Detection[]
  primaryTarget: Detection | null
  fps: number
  frameTimestamp: number
  firingTargetId: string | null
}

export function LiveFeedPanel({
  detections,
  primaryTarget,
  fps,
  frameTimestamp,
  firingTargetId,
}: LiveFeedPanelProps) {
  const locked = primaryTarget?.tier === 'locked'
  const firingTarget = detections.find((d) => d.id === firingTargetId) ?? null

  return (
    <Panel
      title="LIVE FEED — CAM 01"
      eyebrow="OPTICAL / IR FUSION"
      accent={locked ? 'red' : 'cyan'}
      bodyClassName="p-2"
    >
      <div className="relative h-full w-full overflow-hidden bg-black">
        <FeedBackdrop idle={!primaryTarget} />

        <AnimatePresence>
          {detections.map((detection) => (
            <BoundingBox key={detection.id} detection={detection} />
          ))}
        </AnimatePresence>

        <Crosshair target={primaryTarget} />

        <AnimatePresence>
          {firingTarget ? <FireBeam target={firingTarget} /> : null}
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-3 top-3">
            <Readout label="FPS" value={String(fps)} />
          </div>
          <div className="absolute right-3 top-3">
            <Readout label="TARGETS" value={String(detections.length)} />
          </div>
          <div className="absolute bottom-3 left-3 font-mono text-[10px] tracking-wider text-cyan-dim">
            {new Date(frameTimestamp).toISOString().slice(0, 19).replace('T', ' ')}
          </div>
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 font-mono text-[10px] font-bold text-red">
            <span className="h-1.5 w-1.5 rounded-full bg-red" style={{ boxShadow: '0 0 6px #ff3b4a' }} />
            LIVE
          </div>
        </div>
      </div>
    </Panel>
  )
}

function FeedBackdrop({ idle }: { idle: boolean }) {
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#0c2830_0%,_#050a0d_72%)]" />
      <div className="bg-grid absolute inset-0 opacity-25" />
      <motion.div
        className="absolute inset-x-0 top-0 h-1/3"
        style={{ background: 'linear-gradient(180deg, transparent, rgba(53,230,255,0.05), transparent)' }}
        animate={{ y: ['-20%', '340%'] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
      />
      {idle ? (
        <div className="animate-scan-sweep absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-cyan/0 via-cyan/10 to-cyan/0" />
      ) : null}
      <div className="absolute inset-0 shadow-[inset_0_0_100px_50px_rgba(0,0,0,0.75)]" />
    </div>
  )
}

const TIER_STYLES: Record<ConfidenceTier, { border: string; text: string; glow: string }> = {
  tracking: { border: 'border-blue/50', text: 'text-blue', glow: '' },
  acquiring: { border: 'border-amber', text: 'text-amber', glow: 'shadow-[0_0_10px_rgba(255,176,32,0.5)]' },
  locked: { border: 'border-red', text: 'text-red', glow: 'shadow-[0_0_14px_rgba(255,59,74,0.65)]' },
}

function shortId(id: string) {
  return `T-${id.replace(/^trk-/, '').toUpperCase()}`
}

function BoundingBox({ detection }: { detection: Detection }) {
  const style = TIER_STYLES[detection.tier]
  return (
    <motion.div
      className={`absolute border-2 transition-[left,top,width,height] duration-150 ease-linear ${style.border} ${style.glow}`}
      style={{
        left: `${detection.x * 100}%`,
        top: `${detection.y * 100}%`,
        width: `${detection.w * 100}%`,
        height: `${detection.h * 100}%`,
      }}
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
    >
      <span
        className={`absolute -top-5 left-0 whitespace-nowrap font-mono text-[10px] font-bold ${style.text}`}
      >
        {shortId(detection.id)} · {detection.confidence}%
      </span>
    </motion.div>
  )
}

function Crosshair({ target }: { target: Detection | null }) {
  const locked = target?.tier === 'locked'
  const left = target ? `${(target.x + target.w / 2) * 100}%` : '50%'
  const top = target ? `${(target.y + target.h / 2) * 100}%` : '50%'
  const color = locked ? '#ff3b4a' : target ? '#ffb020' : '#35e6ff'

  return (
    <motion.div
      className="pointer-events-none absolute h-0 w-0"
      animate={{ left, top }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
    >
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        {locked ? (
          <span className="animate-pulse-ring absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-red" />
        ) : null}

        <svg width="84" height="84" viewBox="0 0 84 84">
          <circle cx="42" cy="42" r="30" stroke={color} strokeWidth="1" fill="none" opacity="0.5" />
          <circle cx="42" cy="42" r="16" stroke={color} strokeWidth="1.5" fill="none" />
          <line x1="42" y1="4" x2="42" y2="20" stroke={color} strokeWidth="2" />
          <line x1="42" y1="64" x2="42" y2="80" stroke={color} strokeWidth="2" />
          <line x1="4" y1="42" x2="20" y2="42" stroke={color} strokeWidth="2" />
          <line x1="64" y1="42" x2="80" y2="42" stroke={color} strokeWidth="2" />
          {locked ? (
            <>
              <path d="M8 20V8H20" stroke={color} strokeWidth="2" fill="none" />
              <path d="M64 8H76V20" stroke={color} strokeWidth="2" fill="none" />
              <path d="M76 64V76H64" stroke={color} strokeWidth="2" fill="none" />
              <path d="M20 76H8V64" stroke={color} strokeWidth="2" fill="none" />
            </>
          ) : null}
        </svg>

        {target ? (
          <div
            className="absolute left-1/2 top-full mt-1 flex -translate-x-1/2 flex-col items-center whitespace-nowrap text-center font-mono text-[10px] font-semibold"
            style={{ color }}
          >
            {locked ? (
              <GlitchText text="LOCKED" durationMs={250} className="font-display tracking-[0.2em]" />
            ) : null}
            <span>DIST {target.distanceM.toFixed(1)}m</span>
          </div>
        ) : null}
      </div>
    </motion.div>
  )
}

function FireBeam({ target }: { target: Detection }) {
  const x2 = (target.x + target.w / 2) * 100
  const y2 = (target.y + target.h / 2) * 100
  return (
    <motion.svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 0] }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, times: [0, 0.15, 0.7, 1] }}
    >
      <line
        x1="50"
        y1="100"
        x2={x2}
        y2={y2}
        stroke="#ff3b4a"
        strokeWidth="0.6"
        style={{ filter: 'drop-shadow(0 0 3px #ff3b4a)' }}
      />
      <circle cx={x2} cy={y2} r="2.5" fill="#ff3b4a" opacity="0.7" />
    </motion.svg>
  )
}
