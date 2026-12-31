import React from 'react'
import { OfficeCanvas } from './ui/OfficeCanvas'
import { AgentPanel } from './ui/AgentPanel'
import { FileUploader } from './ui/FileUploader'

export function App() {
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: '1rem', background: '#1a1a2e', color: '#fff' }}>
        <h1>🎯 Pixel Office - Data Analysis Agent Playground</h1>
        <p style={{ margin: '0.5rem 0 0', opacity: 0.8 }}>
          3D Pixel Animated Office with Multi-Agent Orchestration
        </p>
      </header>

      <div style={{ flex: 1, display: 'flex', height: 'calc(100vh - 120px)' }}>
        <aside style={{ width: '320px', padding: '1rem', background: '#0f0f1a', color: '#fff', overflow: 'auto' }}>
          <h3>📁 Upload Files</h3>
          <FileUploader />

          <h3 style={{ marginTop: '2rem' }}>🤖 Agents</h3>
          <AgentPanel />
        </aside>

        <main style={{ flex: 1, position: 'relative' }}>
          <OfficeCanvas />
        </main>
      </div>
    </div>
  )
}

export default App