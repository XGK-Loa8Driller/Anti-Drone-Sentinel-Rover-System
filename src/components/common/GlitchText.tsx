import { useEffect, useState } from 'react'

const GLITCH_CHARS = '!<>-_\\/[]{}=+*^?#$%&01'

function randomGlitchChar() {
  return GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)]
}

interface GlitchTextProps {
  text: string
  className?: string
  durationMs?: number
  as?: 'span' | 'h1' | 'div'
}

/** Scrambles in character-by-character, then resolves to the final text. */
export function GlitchText({ text, className, durationMs = 900, as = 'span' }: GlitchTextProps) {
  const [display, setDisplay] = useState(() =>
    text.replace(/\S/g, () => randomGlitchChar()),
  )

  useEffect(() => {
    let frame = 0
    const totalFrames = Math.max(6, Math.round(durationMs / 40))
    const interval = window.setInterval(() => {
      frame += 1
      const revealCount = Math.floor((frame / totalFrames) * text.length)
      setDisplay(
        text
          .split('')
          .map((char, i) => (char === ' ' ? ' ' : i < revealCount ? char : randomGlitchChar()))
          .join(''),
      )
      if (frame >= totalFrames) {
        window.clearInterval(interval)
        setDisplay(text)
      }
    }, 40)
    return () => window.clearInterval(interval)
  }, [text, durationMs])

  const Tag = as
  return <Tag className={className}>{display}</Tag>
}
