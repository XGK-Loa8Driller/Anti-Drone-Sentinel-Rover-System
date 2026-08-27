import { useCallback, useState } from 'react'
import { AuthScreen } from './components/auth/AuthScreen'
import { BootSequence } from './components/boot/BootSequence'
import { TransitionBars } from './components/common/TransitionBars'
import { Dashboard } from './components/dashboard/Dashboard'
import { useAuth } from './hooks/useAuth'

type Phase = 'boot' | 'auth' | 'dashboard'

const COVER_MS = 520
const REVEAL_DELAY_MS = 60

function App() {
  const [phase, setPhase] = useState<Phase>('boot')
  const [covered, setCovered] = useState(false)
  const { agentCode, login, register, logout } = useAuth()

  const transitionTo = useCallback((next: Phase) => {
    setCovered(true)
    window.setTimeout(() => {
      setPhase(next)
      window.setTimeout(() => setCovered(false), REVEAL_DELAY_MS)
    }, COVER_MS)
  }, [])

  const handleLogout = useCallback(() => {
    logout()
    transitionTo('auth')
  }, [logout, transitionTo])

  return (
    <>
      {phase === 'boot' ? <BootSequence onComplete={() => transitionTo('auth')} /> : null}
      {phase === 'auth' ? (
        <AuthScreen login={login} register={register} onAuthenticated={() => transitionTo('dashboard')} />
      ) : null}
      {phase === 'dashboard' ? <Dashboard agentCode={agentCode} onLogout={handleLogout} /> : null}
      <TransitionBars covered={covered} />
    </>
  )
}

export default App
