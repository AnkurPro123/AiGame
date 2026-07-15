// src/components/GameCanvas.jsx
import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import { io } from 'socket.io-client';
import { Player } from './Player';
import { Coin } from './Coin';

const socket = io('http://localhost:4000');

export const GameCanvas = () => {
  const [players, setPlayers] = useState({});
  const [localId, setLocalId] = useState(null);
  const [coin, setCoin] = useState(null);

  useEffect(() => {
    socket.on('connect', () => setLocalId(socket.id));

    socket.on('currentPlayers', (serverPlayers) => setPlayers(serverPlayers));

    socket.on('newPlayer', (newPlayerData) => {
      setPlayers((prev) => ({ ...prev, [newPlayerData.id]: newPlayerData }));
    });

    socket.on('playerMoved', (updatedPlayer) => {
      setPlayers((prev) => ({ 
        ...prev, 
        [updatedPlayer.id]: { ...prev[updatedPlayer.id], ...updatedPlayer } 
      }));
    });

    socket.on('coinSpawned', (coinData) => setCoin(coinData));

    socket.on('scoreUpdate', ({ playerId, score }) => {
      setPlayers((prev) => ({
        ...prev,
        [playerId]: { ...prev[playerId], score }
      }));
    });

    socket.on('playerDisconnected', (id) => {
      setPlayers((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    });

    return () => {
      socket.off('connect');
      socket.off('currentPlayers');
      socket.off('newPlayer');
      socket.off('playerMoved');
      socket.off('coinSpawned');
      socket.off('scoreUpdate');
      socket.off('playerDisconnected');
    };
  }, []);

  return (
    <>
      {/* 2D HUD OVERLAY - Leaderboard */}
      <div style={{
        position: 'absolute', top: 20, right: 20, zIndex: 100,
        background: 'rgba(0,0,0,0.7)', padding: '15px', borderRadius: '10px',
        color: 'white', fontFamily: 'monospace', minWidth: '180px'
      }}>
        <h3 style={{ margin: '0 0 10px 0', borderBottom: '1px solid #444' }}>🏆 LEADERBOARD</h3>
        {Object.values(players)
          .sort((a, b) => b.score - a.score)
          .map(p => (
            <div key={p.id} style={{ color: p.id === localId ? '#00ffcc' : p.color, display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span>{p.id === localId ? 'YOU' : p.id.slice(0, 4)}</span>
              <span>{p.score || 0} pts</span>
            </div>
          ))
        }
      </div>

      <div style={{ width: '100vw', height: '100vh', background: '#111' }}>
        <Canvas camera={{ position: [0, 10, 12], fov: 55 }}>
          <ambientLight intensity={0.4} />
          <pointLight position={[10, 15, 10]} intensity={1.5} />
          
          {/* Game Arena Grid & Border limits */}
          <Grid args={[20, 20]} cellColor="#333" sectionColor="#00ffcc" position={[0, 0, 0]} />
          
          {/* Boundary Walls */}
          <mesh position={[0, 0.5, -10]}><boxGeometry args={[20, 1, 0.2]} /><meshStandardMaterial color="#222" /></mesh>
          <mesh position={[0, 0.5, 10]}><boxGeometry args={[20, 1, 0.2]} /><meshStandardMaterial color="#222" /></mesh>
          <mesh position={[-10, 0.5, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[20, 1, 0.2]} /><meshStandardMaterial color="#222" /></mesh>
          <mesh position={[10, 0.5, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[20, 1, 0.2]} /><meshStandardMaterial color="#222" /></mesh>

          {/* Golden Coin Target */}
          <Coin position={coin} />

          {/* Render Active players */}
          {Object.keys(players).map((id) => (
            <Player
              key={id}
              isLocal={id === localId}
              playerData={players[id]}
              socket={socket}
              coinPosition={coin}
            />
          ))}

          <OrbitControls makeDefault maxPolarAngle={Math.PI / 2.1} minDistance={5} maxDistance={20} />
        </Canvas>
      </div>
    </>
  );
};