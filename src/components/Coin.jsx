// src/components/Coin.jsx
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export const Coin = ({ position }) => {
  const coinRef = useRef();

  useFrame((state) => {
    if (coinRef.current) {
      // Spin the coin
      coinRef.current.rotation.y += 0.05;
      // Hover up and down slightly
      coinRef.current.position.y = 0.5 + Math.sin(state.clock.getElapsedTime() * 5) * 0.15;
    }
  });

  if (!position) return null;

  return (
    <mesh ref={coinRef} position={[position.x, 0.5, position.z]}>
      <cylinderGeometry args={[0.4, 0.4, 0.1, 16]} />
      <meshStandardMaterial 
        color="#ffd700" 
        emissive="#ffaa00" 
        emissiveIntensity={0.5} 
        metalness={0.8} 
        roughness={0.1} 
      />
    </mesh>
  );
};