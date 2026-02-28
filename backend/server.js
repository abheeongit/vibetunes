import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';

// Route imports
import authRoutes from './routes/auth.js';
import musicRoutes from './routes/music.js';
import playlistRoutes from './routes/playlists.js';
import historyRoutes from './routes/history.js';
import analyticsRoutes from './routes/analytics.js';
import moodRoutes from './routes/mood.js';
import recommendationsRoutes from './routes/recommendations.js';
import friendsRoutes from './routes/friends.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Create HTTP server
const server = createServer(app);

// WebSocket server for Jam sessions
const wss = new WebSocketServer({ server });

// Store active jam sessions
const jamSessions = new Map();

// Generate random session code
function generateSessionCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// WebSocket connection handler
wss.on('connection', (ws) => {
  console.log('New WebSocket connection');
  
  ws.isAlive = true;
  ws.sessionCode = null;
  ws.userId = null;
  ws.username = null;
  ws.isHost = false;
  
  ws.on('pong', () => {
    ws.isAlive = true;
  });
  
  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data);
      handleJamMessage(ws, message);
    } catch (err) {
      console.error('WebSocket message error:', err);
    }
  });
  
  ws.on('close', () => {
    handleDisconnect(ws);
  });
});

// Handle jam session messages
function handleJamMessage(ws, message) {
  const { type, payload } = message;
  
  switch (type) {
    case 'CREATE_SESSION':
      createJamSession(ws, payload);
      break;
    case 'JOIN_SESSION':
      joinJamSession(ws, payload);
      break;
    case 'LEAVE_SESSION':
      leaveJamSession(ws);
      break;
    case 'SYNC_PLAYBACK':
      syncPlayback(ws, payload);
      break;
    case 'CHAT_MESSAGE':
      sendChatMessage(ws, payload);
      break;
    case 'QUEUE_ADD':
      addToSessionQueue(ws, payload);
      break;
    default:
      console.log('Unknown message type:', type);
  }
}

function createJamSession(ws, { userId, username }) {
  const code = generateSessionCode();
  
  const session = {
    code,
    hostId: userId,
    hostUsername: username,
    participants: new Map([[userId, { ws, username, isHost: true }]]),
    currentTrack: null,
    isPlaying: false,
    currentTime: 0,
    queue: [],
    createdAt: Date.now()
  };
  
  jamSessions.set(code, session);
  
  ws.sessionCode = code;
  ws.userId = userId;
  ws.username = username;
  ws.isHost = true;
  
  ws.send(JSON.stringify({
    type: 'SESSION_CREATED',
    payload: {
      code,
      hostUsername: username,
      participants: [{ userId, username, isHost: true }]
    }
  }));
  
  console.log(`Jam session ${code} created by ${username}`);
}

function joinJamSession(ws, { code, userId, username }) {
  const session = jamSessions.get(code);
  
  if (!session) {
    ws.send(JSON.stringify({
      type: 'ERROR',
      payload: { message: 'Session not found' }
    }));
    return;
  }
  
  // Add participant
  session.participants.set(userId, { ws, username, isHost: false });
  
  ws.sessionCode = code;
  ws.userId = userId;
  ws.username = username;
  ws.isHost = false;
  
  // Notify all participants
  const participants = Array.from(session.participants.entries()).map(([id, p]) => ({
    userId: id,
    username: p.username,
    isHost: p.isHost
  }));
  
  broadcastToSession(code, {
    type: 'PARTICIPANT_JOINED',
    payload: { userId, username, participants }
  });
  
  // Send current state to new participant
  ws.send(JSON.stringify({
    type: 'SESSION_STATE',
    payload: {
      code,
      hostUsername: session.hostUsername,
      participants,
      currentTrack: session.currentTrack,
      isPlaying: session.isPlaying,
      currentTime: session.currentTime,
      queue: session.queue
    }
  }));
  
  console.log(`${username} joined jam session ${code}`);
}

function leaveJamSession(ws) {
  const { sessionCode, userId, username, isHost } = ws;
  
  if (!sessionCode) return;
  
  const session = jamSessions.get(sessionCode);
  if (!session) return;
  
  session.participants.delete(userId);
  
  if (session.participants.size === 0 || isHost) {
    // Close session if host leaves or no participants
    broadcastToSession(sessionCode, {
      type: 'SESSION_ENDED',
      payload: { reason: isHost ? 'Host left the session' : 'Session closed' }
    });
    jamSessions.delete(sessionCode);
    console.log(`Jam session ${sessionCode} ended`);
  } else {
    // Notify remaining participants
    broadcastToSession(sessionCode, {
      type: 'PARTICIPANT_LEFT',
      payload: {
        userId,
        username,
        participants: Array.from(session.participants.entries()).map(([id, p]) => ({
          userId: id,
          username: p.username,
          isHost: p.isHost
        }))
      }
    });
  }
  
  ws.sessionCode = null;
}

function syncPlayback(ws, payload) {
  const { sessionCode, isHost } = ws;
  
  if (!sessionCode) return;
  
  const session = jamSessions.get(sessionCode);
  if (!session) return;
  
  // Only host can control playback
  if (!isHost) {
    ws.send(JSON.stringify({
      type: 'ERROR',
      payload: { message: 'Only the host can control playback' }
    }));
    return;
  }
  
  // Update session state
  if (payload.currentTrack !== undefined) session.currentTrack = payload.currentTrack;
  if (payload.isPlaying !== undefined) session.isPlaying = payload.isPlaying;
  if (payload.currentTime !== undefined) session.currentTime = payload.currentTime;
  
  // Broadcast to all participants except host
  session.participants.forEach((participant, id) => {
    if (id !== ws.userId && participant.ws.readyState === 1) {
      participant.ws.send(JSON.stringify({
        type: 'PLAYBACK_UPDATE',
        payload: {
          currentTrack: session.currentTrack,
          isPlaying: session.isPlaying,
          currentTime: session.currentTime
        }
      }));
    }
  });
}

function sendChatMessage(ws, { text }) {
  const { sessionCode, userId, username } = ws;
  
  if (!sessionCode || !text) return;
  
  broadcastToSession(sessionCode, {
    type: 'CHAT_MESSAGE',
    payload: {
      userId,
      username,
      text,
      timestamp: Date.now()
    }
  });
}

function addToSessionQueue(ws, { track }) {
  const { sessionCode } = ws;
  
  if (!sessionCode || !track) return;
  
  const session = jamSessions.get(sessionCode);
  if (!session) return;
  
  session.queue.push({ ...track, addedBy: ws.username });
  
  broadcastToSession(sessionCode, {
    type: 'QUEUE_UPDATED',
    payload: { queue: session.queue }
  });
}

function broadcastToSession(code, message) {
  const session = jamSessions.get(code);
  if (!session) return;
  
  const messageStr = JSON.stringify(message);
  session.participants.forEach((participant) => {
    if (participant.ws.readyState === 1) {
      participant.ws.send(messageStr);
    }
  });
}

function handleDisconnect(ws) {
  leaveJamSession(ws);
  console.log('WebSocket disconnected');
}

// Ping clients every 30 seconds to keep connections alive
const pingInterval = setInterval(() => {
  wss.clients.forEach((ws) => {
    if (!ws.isAlive) {
      handleDisconnect(ws);
      return ws.terminate();
    }
    ws.isAlive = false;
    ws.ping();
  });
}, 30000);

wss.on('close', () => {
  clearInterval(pingInterval);
});

// Middleware
app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (mobile apps, curl, etc)
    if (!origin) return callback(null, true);
    
    // Allow any localhost port
    if (origin.match(/^http:\/\/localhost:\d+$/)) {
      return callback(null, true);
    }
    
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/music', musicRoutes);
app.use('/api/playlists', playlistRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/mood', moodRoutes);
app.use('/api/recommendations', recommendationsRoutes);
app.use('/api/friends', friendsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'VibeTunes API is running' });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

server.listen(PORT, () => {
  console.log(`🎵 VibeTunes Backend running on port ${PORT}`);
  console.log(`🎧 WebSocket server ready for Jam sessions`);
});
