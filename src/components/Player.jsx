// src/components/Player.jsx
import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useKeyboard } from '../hooks/useKeyboard';
import * as THREE from 'three';

export const Player = ({ isLocal, playerData, socket, coinPosition }) => {
  const meshRef = useRef();
  const bodyRef = useRef();
  const actions = useKeyboard();
  const SPEED = 8; // Faster for challenging gameplay!

  useEffect(() => {
    if (meshRef.current && playerData) {
      meshRef.current.position.set(playerData.x, playerData.y, playerData.z);
    }
  }, [playerData]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    if (isLocal) {
      const { moveForward, moveBackward, moveLeft, moveRight } = actions;
      let dx = 0;
      let dz = 0;

      if (moveForward) dz -= SPEED * delta;
      if (moveBackward) dz += SPEED * delta;
      if (moveLeft) dx -= SPEED * delta;
      if (moveRight) dx += SPEED * delta;

      // Update position
      meshRef.current.position.x += dx;
      meshRef.current.position.z += dz;

      // Keep inside bounds of our 20x20 grid
      meshRef.current.position.x = THREE.MathUtils.clamp(meshRef.current.position.x, -9.5, 9.5);
      meshRef.current.position.z = THREE.MathUtils.clamp(meshRef.current.position.z, -9.5, 9.5);

      // Rotate character to face movement direction & tilt slightly
      if (dx !== 0 || dz !== 0) {
        const targetAngle = Math.atan2(dx, dz);
        meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, targetAngle, 0.15);
        bodyRef.current.rotation.z = THREE.MathUtils.lerp(bodyRef.current.rotation.z, -dx * 0.5, 0.2);
        bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, dz * 0.5, 0.2);
        
        // Notify network
        socket.emit('playerMovement', {
          x: meshRef.current.position.x,
          y: meshRef.current.position.y,
          z: meshRef.current.position.z,
        });
      } else {
        // Return to upright stance when standing still
        bodyRef.current.rotation.z = THREE.MathUtils.lerp(bodyRef.current.rotation.z, 0, 0.1);
        bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, 0, 0.1);
      }

      // Check collision with Coin (Local client authority for instant responsiveness)
      if (coinPosition) {
        const distance = meshRef.current.position.distanceTo(
          new THREE.Vector3(coinPosition.x, coinPosition.y, coinPosition.z)
        );
        if (distance < 1.1) { // Player radius (0.6) + Coin radius (0.5)
          socket.emit('collectCoin');
        }
      }
    } else {
      // Interpolate remote players smoothly so they don't stutter
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, playerData.x, 0.3);
      meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, playerData.z, 0.3);
    }
  });

  return (
    <group ref={meshRef}>
      {/* Dynamic Hover Body */}
      <group ref={bodyRef}>
        {/* Floating Main Body Sphere */}
        <mesh position={[0, 0.3, 0]}>
          <sphereGeometry args={[0.5, 16, 16]} />
          <meshStandardMaterial color={playerData.color || "royalblue"} roughness={0.2} metalness={0.1} />
        </mesh>
        
        {/* Glowy Visor (Faces forward) */}
        <mesh position={[0, 0.4, 0.4]}>
          <boxGeometry args={[0.6, 0.15, 0.1]} />
          <meshBasicMaterial color={isLocal ? "#00ffcc" : "#ff0055"} />
        </mesh>
      </group>

      {/* Little Hover shadow beneath bot */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 0]}>
        <ringGeometry args={[0.1, 0.35, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.4} />
      </mesh>
    </group>
  );
};