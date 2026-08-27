import { AnimatePresence, motion } from 'framer-motion'
import { type FormEvent, useState } from 'react'
import { DEMO_CREDENTIALS, type RegisterResult } from '../../hooks/useAuth'
import { CornerBrackets } from '../common/Panel'
import { GlitchText } from '../common/GlitchText'

interface AuthScreenProps {
  login: (code: string, password: string) => boolean
  register: (code: string, password: string, confirm: string) => RegisterResult
  onAuthenticated: () => void
}

type View = 'login' | 'register'
type Status = 'idle' | 'granted' | 'denied'

export function AuthScreen({ login, register, onAuthenticated }: AuthScreenProps) {
  const [view, setView] = useState<View>('login')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [note, setNote] = useState<{ tone: 'ok' | 'warn'; text: string } | null>(null)

  function resetSecrets() {
    setPassword('')
    setConfirm('')
  }

  function handleLogin(e: FormEvent) {
    e.preventDefault()
    if (status !== 'idle') return
    if (login(code, password)) {
      setStatus('granted')
      window.setTimeout(onAuthenticated, 900)
    } else {
      setStatus('denied')
      window.setTimeout(() => setStatus('idle'), 1000)
    }
  }

  function handleRegister(e: FormEvent) {
    e.preventDefault()
    const result = register(code, password, confirm)
    if (result === 'ok') {
      setNote({ tone: 'ok', text: `Agent ${code.trim().toUpperCase()} registered. Sign in below.` })
      setView('login')
      resetSecrets()
    } else if (result === 'exists') {
      setNote({ tone: 'warn', text: 'Agent code already registered.' })
    } else if (result === 'mismatch') {
      setNote({ tone: 'warn', text: 'Passwords do not match.' })
    } else {
      setNote({ tone: 'warn', text: 'Password must be at least 4 characters.' })
    }
  }

  function switchView(next: View) {
    setView(next)
    setNote(null)
    resetSecrets()
  }

  return (
    <div className="bg-grid relative flex h-svh w-full items-center justify-center bg-void px-4">
      <div className="animate-flicker absolute inset-0 bg-noise opacity-20" />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{
          opacity: 1,
          y: 0,
          x: status === 'denied' ? [0, -10, 10, -8, 8, -4, 4, 0] : 0,
        }}
        transition={{ duration: status === 'denied' ? 0.45 : 0.4 }}
        className="relative w-full max-w-sm"
      >
        <AnimatedBorder danger={status === 'denied'} />

        <div className="relative border border-panel-line bg-panel/90 px-7 py-8 backdrop-blur-sm">
          <CornerBrackets accent={status === 'denied' ? 'red' : 'cyan'} />

          <div className="mb-6 text-center">
            <p className="font-mono text-[10px] tracking-[0.35em] text-cyan-dim">
              SENTINEL ROVER SYSTEM
            </p>
            <h1 className="text-glow-cyan font-display text-lg font-bold tracking-[0.15em] text-cyan">
              {view === 'login' ? 'OPERATOR ACCESS' : 'AGENT REGISTRATION'}
            </h1>
          </div>

          <AnimatePresence mode="wait">
            {status === 'granted' ? (
              <motion.div
                key="granted"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-2 py-8"
              >
                <GlitchText
                  text="ACCESS GRANTED"
                  durationMs={500}
                  className="text-glow-cyan font-display text-xl font-bold tracking-[0.2em] text-green"
                />
                <p className="font-mono text-xs text-cyan-dim">
                  Welcome, {code.trim().toUpperCase()}
                </p>
              </motion.div>
            ) : view === 'login' ? (
              <motion.form
                key="login"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleLogin}
                className="flex flex-col gap-4"
              >
                {status === 'denied' ? (
                  <GlitchText
                    text="ACCESS DENIED"
                    durationMs={350}
                    className="text-glow-red text-center font-display text-sm font-bold tracking-[0.2em] text-red"
                  />
                ) : note ? (
                  <p className={`text-center font-mono text-[11px] ${note.tone === 'ok' ? 'text-green' : 'text-amber'}`}>
                    {note.text}
                  </p>
                ) : null}

                <Field label="AGENT CODE" value={code} onChange={setCode} placeholder={DEMO_CREDENTIALS.code} autoFocus />
                <Field label="PASSWORD" value={password} onChange={setPassword} type="password" placeholder="••••••••" />

                <button
                  type="submit"
                  className="mt-2 border border-cyan/60 bg-cyan/10 py-2.5 font-display text-xs font-bold tracking-[0.25em] text-cyan transition-colors hover:bg-cyan/20"
                >
                  AUTHENTICATE
                </button>

                <p className="text-center font-mono text-[10px] text-cyan-dim">
                  demo: {DEMO_CREDENTIALS.code} / {DEMO_CREDENTIALS.password}
                </p>

                <button
                  type="button"
                  onClick={() => switchView('register')}
                  className="text-center font-mono text-[11px] text-cyan-dim underline decoration-dotted underline-offset-4 hover:text-cyan"
                >
                  New Agent? Register
                </button>
              </motion.form>
            ) : (
              <motion.form
                key="register"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleRegister}
                className="flex flex-col gap-4"
              >
                {note ? (
                  <p className={`text-center font-mono text-[11px] ${note.tone === 'ok' ? 'text-green' : 'text-amber'}`}>
                    {note.text}
                  </p>
                ) : null}

                <Field label="AGENT CODE" value={code} onChange={setCode} placeholder="NEW-AGENT-CODE" autoFocus />
                <Field label="PASSWORD" value={password} onChange={setPassword} type="password" placeholder="••••••••" />
                <Field label="CONFIRM PASSWORD" value={confirm} onChange={setConfirm} type="password" placeholder="••••••••" />

                <button
                  type="submit"
                  className="mt-2 border border-cyan/60 bg-cyan/10 py-2.5 font-display text-xs font-bold tracking-[0.25em] text-cyan transition-colors hover:bg-cyan/20"
                >
                  REGISTER AGENT
                </button>

                <button
                  type="button"
                  onClick={() => switchView('login')}
                  className="text-center font-mono text-[11px] text-cyan-dim underline decoration-dotted underline-offset-4 hover:text-cyan"
                >
                  Back to sign in
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}

interface FieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  placeholder?: string
  autoFocus?: boolean
}

function Field({ label, value, onChange, type = 'text', placeholder, autoFocus }: FieldProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-mono text-[10px] tracking-[0.25em] text-cyan-dim">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        required
        className="border border-panel-line bg-void px-3 py-2 font-mono text-sm text-cyan outline-none transition-colors focus:border-cyan/70"
      />
    </label>
  )
}

function AnimatedBorder({ danger }: { danger: boolean }) {
  return (
    <motion.div
      className="absolute -inset-[1px]"
      style={{
        background: danger
          ? 'conic-gradient(from 0deg, transparent, #ff3b4a, transparent 40%)'
          : 'conic-gradient(from 0deg, transparent, #35e6ff, transparent 40%)',
      }}
      animate={{ rotate: 360 }}
      transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
    />
  )
}
