import express from 'express';
import http from 'http';
import { Server } from 'socket.io';

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const players = {};
// Server-authoritative coin position
let coin = { x: (Math.random() - 0.5) * 20, y: 0.5, z: (Math.random() - 0.5) * 20 };

io.on('connection', (socket) => {
  console.log(`Player joined: ${socket.id}`);

  // Initialize player with a score and a random color
  players[socket.id] = { 
    id: socket.id, 
    x: 0, 
    y: 0.5, 
    z: 0, 
    score: 0,
    color: `hsl(${Math.random() * 360}, 80%, 60%)` 
  };

  // Sync state to the new connection
  socket.emit('currentPlayers', players);
  socket.emit('coinSpawned', coin);
  
  socket.broadcast.emit('newPlayer', players[socket.id]);

  socket.on('playerMovement', (movementData) => {
    if (players[socket.id]) {
      players[socket.id].x = movementData.x;
      players[socket.id].y = movementData.y;
      players[socket.id].z = movementData.z;
      socket.broadcast.emit('playerMoved', players[socket.id]);
    }
  });

  // Handle a player collecting the coin
  socket.on('collectCoin', () => {
    if (players[socket.id]) {
      players[socket.id].score += 1;
      
      // Move coin to a new random arena spot
      coin = { 
        x: (Math.random() - 0.5) * 18, 
        y: 0.5, 
        z: (Math.random() - 0.5) * 18 
      };

      // Broadcast updated scores and the new coin position to everyone
      io.emit('scoreUpdate', { playerId: socket.id, score: players[socket.id].score });
      io.emit('coinSpawned', coin);
    }
  });

  socket.on('disconnect', () => {
    delete players[socket.id];
    io.emit('playerDisconnected', socket.id);
  });
});

server.listen(4000, () => console.log('Game server on port 4000, Ok boi'));