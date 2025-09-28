import { Server } from 'socket.io';

// Global variable to store Socket.IO server instance
let ioInstance: Server | null = null;

export const getServer = (): Server | null => {
  return ioInstance;
};

export const setServer = (server: Server): void => {
  ioInstance = server;
};

export const setupSocket = (io: Server) => {
  // Store the server instance globally
  ioInstance = io;
  
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    // Join rooms for real-time updates
    socket.on('join-character-room', (characterId: string) => {
      socket.join(`character-${characterId}`);
      console.log(`Client ${socket.id} joined character room: ${characterId}`);
    });

    socket.on('leave-character-room', (characterId: string) => {
      socket.leave(`character-${characterId}`);
      console.log(`Client ${socket.id} left character room: ${characterId}`);
    });

    // Handle like updates
    socket.on('character-liked', (data: { characterId: string; userId: string; likesCount: number }) => {
      // Broadcast to all users in the character room
      io.to(`character-${data.characterId}`).emit('character-like-update', {
        characterId: data.characterId,
        likesCount: data.likesCount,
        userId: data.userId,
        timestamp: new Date().toISOString()
      });
    });

    socket.on('character-unliked', (data: { characterId: string; userId: string; likesCount: number }) => {
      // Broadcast to all users in the character room
      io.to(`character-${data.characterId}`).emit('character-like-update', {
        characterId: data.characterId,
        likesCount: data.likesCount,
        userId: data.userId,
        timestamp: new Date().toISOString()
      });
    });

    // Handle chat updates
    socket.on('chat-created', (data: { characterId: string; userId: string; chatsCount: number }) => {
      // Broadcast to all users in the character room
      io.to(`character-${data.characterId}`).emit('character-chat-update', {
        characterId: data.characterId,
        chatsCount: data.chatsCount,
        userId: data.userId,
        timestamp: new Date().toISOString()
      });
    });

    // Handle messages (for chat functionality)
    socket.on('message', (msg: { text: string; senderId: string }) => {
      // Echo: broadcast message only the client who send the message
      socket.emit('message', {
        text: `Echo: ${msg.text}`,
        senderId: 'system',
        timestamp: new Date().toISOString(),
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });

    // Send welcome message
    socket.emit('message', {
      text: 'Welcome to Real-time Update Server!',
      senderId: 'system',
      timestamp: new Date().toISOString(),
    });
  });
};