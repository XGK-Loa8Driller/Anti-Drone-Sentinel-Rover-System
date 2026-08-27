import { useCallback, useState } from 'react'

/**
 * MOCK AUTH LAYER — for demo purposes only.
 *
 * Agent credentials are stored in plain text in localStorage. This is not
 * a real authentication system: there is no hashing, no server, and no
 * protection against tampering. Replace with a real backend (proper
 * password hashing, session tokens, HTTPS) before this ever touches a
 * real deployment.
 */

const AGENTS_KEY = 'sentinel.agents'
const SESSION_KEY = 'sentinel.session'
const DEMO_AGENT_CODE = 'SENTINEL-01'
const DEMO_AGENT_PASSWORD = 'access1234'

type AgentDirectory = Record<string, string>

function readAgents(): AgentDirectory {
  try {
    const raw = window.localStorage.getItem(AGENTS_KEY)
    if (!raw) {
      const seeded: AgentDirectory = { [DEMO_AGENT_CODE]: DEMO_AGENT_PASSWORD }
      window.localStorage.setItem(AGENTS_KEY, JSON.stringify(seeded))
      return seeded
    }
    return JSON.parse(raw) as AgentDirectory
  } catch {
    return { [DEMO_AGENT_CODE]: DEMO_AGENT_PASSWORD }
  }
}

function writeAgents(agents: AgentDirectory) {
  window.localStorage.setItem(AGENTS_KEY, JSON.stringify(agents))
}

export type RegisterResult = 'ok' | 'exists' | 'mismatch' | 'invalid'

interface UseAuthResult {
  agentCode: string | null
  login: (code: string, password: string) => boolean
  register: (code: string, password: string, confirmPassword: string) => RegisterResult
  logout: () => void
}

export function useAuth(): UseAuthResult {
  const [agentCode, setAgentCode] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(SESSION_KEY)
    } catch {
      return null
    }
  })

  const login = useCallback((code: string, password: string): boolean => {
    const normalized = code.trim().toUpperCase()
    const agents = readAgents()
    if (!normalized || agents[normalized] !== password) return false
    window.localStorage.setItem(SESSION_KEY, normalized)
    setAgentCode(normalized)
    return true
  }, [])

  const register = useCallback(
    (code: string, password: string, confirmPassword: string): RegisterResult => {
      const normalized = code.trim().toUpperCase()
      if (!normalized || password.length < 4) return 'invalid'
      if (password !== confirmPassword) return 'mismatch'
      const agents = readAgents()
      if (agents[normalized]) return 'exists'
      agents[normalized] = password
      writeAgents(agents)
      return 'ok'
    },
    [],
  )

  const logout = useCallback(() => {
    window.localStorage.removeItem(SESSION_KEY)
    setAgentCode(null)
  }, [])

  return { agentCode, login, register, logout }
}

export const DEMO_CREDENTIALS = { code: DEMO_AGENT_CODE, password: DEMO_AGENT_PASSWORD }
