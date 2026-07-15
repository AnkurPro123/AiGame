import { GameCanvas } from './components/GameCanvas';
import './App.css'

function App() {
  return (
    <main style={{ width: '100vw', height: '100vh', margin: 0, padding: 0, overflow: 'hidden' }}>
      {/* HUD / UI Overlay (optional) */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        zIndex: 10,
        color: 'white',
        fontFamily: 'sans-serif',
        pointerEvents: 'none' // Allows clicking through the text to the canvas
      }}>
        <h1 style={{ margin: '0 0 5px 0', fontSize: '24px' }}>3D Multiplayer Sandbox</h1>
        <p style={{ margin: 0, opacity: 0.8 }}>Use WASD or Arrow Keys to move.</p>
      </div>

      {/* The 3D Game Canvas */}
      <GameCanvas />
    </main>
  )
}

export default App
