import './App.css'

type PanelStatus = 'online' | 'standby' | 'offline'

interface Panel {
  id: string
  title: string
  status: PanelStatus
  description: string
}

const PANELS: Panel[] = [
  {
    id: 'detection',
    title: 'Drone Detection',
    status: 'standby',
    description: 'Live radar / RF / vision feed will appear here.',
  },
  {
    id: 'telemetry',
    title: 'Rover Telemetry',
    status: 'standby',
    description: 'Position, heading, battery, and sensor data will appear here.',
  },
  {
    id: 'controls',
    title: 'Manual Controls',
    status: 'standby',
    description: 'Drive, turret, and countermeasure controls will appear here.',
  },
  {
    id: 'alerts',
    title: 'Alert Log',
    status: 'standby',
    description: 'Threat events and system alerts will appear here.',
  },
]

function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <div>
            <h1>Anti-Drone Sentinel Rover System</h1>
            <p className="subtitle">Command &amp; Control Dashboard</p>
          </div>
        </div>
        <div className="connection-status">
          <span className="dot dot-offline" aria-hidden="true" />
          Not connected
        </div>
      </header>

      <main className="panel-grid">
        {PANELS.map((panel) => (
          <section key={panel.id} className="panel" aria-labelledby={`${panel.id}-title`}>
            <div className="panel-header">
              <h2 id={`${panel.id}-title`}>{panel.title}</h2>
              <span className={`status-badge status-${panel.status}`}>{panel.status}</span>
            </div>
            <p className="panel-body">{panel.description}</p>
          </section>
        ))}
      </main>

      <footer className="app-footer">
        <p>Placeholder UI — features will be wired up as they&apos;re defined.</p>
      </footer>
    </div>
  )
}

export default App
