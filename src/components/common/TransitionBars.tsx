import { motion } from 'framer-motion'

const BAR_COUNT = 9

/**
 * Full-screen shutter overlay used for every phase change (boot -> login,
 * login -> dashboard). `covered` true closes the blinds; false opens them.
 * Content underneath is swapped while fully covered, so the reveal always
 * has something new behind it rather than a plain cross-fade.
 */
export function TransitionBars({ covered }: { covered: boolean }) {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 flex"
      style={{ pointerEvents: covered ? 'auto' : 'none' }}
      aria-hidden="true"
    >
      {Array.from({ length: BAR_COUNT }, (_, i) => {
        const anchorTop = i % 2 === 0
        return (
          <motion.div
            key={i}
            className="relative h-full flex-1 border-x border-cyan/10 bg-void"
            style={{ transformOrigin: anchorTop ? 'top' : 'bottom' }}
            animate={{ scaleY: covered ? 1 : 0 }}
            transition={{
              duration: 0.5,
              delay: i * 0.045,
              ease: [0.76, 0, 0.24, 1],
            }}
          >
            <div className="bg-grid absolute inset-0 opacity-40" />
          </motion.div>
        )
      })}
    </div>
  )
}
