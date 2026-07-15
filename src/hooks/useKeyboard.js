// src/hooks/useKeyboard.js
import { useEffect, useState } from 'react';

export const useKeyboard = () => {
  const [movement, setMovement] = useState({
    moveForward: false, moveBackward: false, moveLeft: false, moveRight: false
  });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') setMovement(m => ({ ...m, moveForward: true }));
      if (e.code === 'KeyS' || e.code === 'ArrowDown') setMovement(m => ({ ...m, moveBackward: true }));
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') setMovement(m => ({ ...m, moveLeft: true }));
      if (e.code === 'KeyD' || e.code === 'ArrowRight') setMovement(m => ({ ...m, moveRight: true }));
    };

    const handleKeyUp = (e) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') setMovement(m => ({ ...m, moveForward: false }));
      if (e.code === 'KeyS' || e.code === 'ArrowDown') setMovement(m => ({ ...m, moveBackward: false }));
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') setMovement(m => ({ ...m, moveLeft: false }));
      if (e.code === 'KeyD' || e.code === 'ArrowRight') setMovement(m => ({ ...m, moveRight: false }));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return movement;
};