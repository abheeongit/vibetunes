import { create } from 'zustand';
import usePlayerStore from './playerStore';
import toast from 'react-hot-toast';

const useJamStore = create((set, get) => ({
  // WebSocket connection
  ws: null,
  isConnected: false,
  
  // Session state
  sessionCode: null,
  isHost: false,
  hostUsername: null,
  participants: [],
  
  // Chat messages
  messages: [],
  
  // Session queue (separate from player queue)
  sessionQueue: [],
  
  // Connect to WebSocket
  connect: () => {
    const state = get();
    if (state.ws && state.ws.readyState === WebSocket.OPEN) return;
    
    try {
      const wsUrl = `ws://localhost:5000`;
      const ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        console.log('Connected to Jam server');
        set({ ws, isConnected: true });
      };
      
      ws.onclose = () => {
        console.log('Disconnected from Jam server');
        set({ ws: null, isConnected: false, sessionCode: null, isHost: false, participants: [], messages: [] });
      };
      
      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        // Don't show toast on initial connection attempt
      };
      
      ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        get().handleMessage(message);
      };
      
      set({ ws });
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
    }
  },
  
  // Disconnect
  disconnect: () => {
    const { ws } = get();
    if (ws) {
      ws.close();
    }
    set({ ws: null, isConnected: false, sessionCode: null, isHost: false, participants: [], messages: [] });
  },
  
  // Handle incoming messages
  handleMessage: (message) => {
    const { type, payload } = message;
    
    switch (type) {
      case 'SESSION_CREATED':
        set({
          sessionCode: payload.code,
          isHost: true,
          hostUsername: payload.hostUsername,
          participants: payload.participants
        });
        toast.success(`Jam session created! Code: ${payload.code}`);
        break;
        
      case 'SESSION_STATE':
        set({
          sessionCode: payload.code,
          hostUsername: payload.hostUsername,
          participants: payload.participants,
          sessionQueue: payload.queue || []
        });
        // Sync playback state
        if (payload.currentTrack) {
          const playerStore = usePlayerStore.getState();
          playerStore.playTrack(payload.currentTrack, [payload.currentTrack], 0);
          if (!payload.isPlaying) {
            setTimeout(() => playerStore.pause(), 100);
          }
        }
        toast.success(`Joined ${payload.hostUsername}'s Jam session!`);
        break;
        
      case 'PARTICIPANT_JOINED':
        set({ participants: payload.participants });
        toast.success(`${payload.username} joined the Jam!`);
        break;
        
      case 'PARTICIPANT_LEFT':
        set({ participants: payload.participants });
        toast(`${payload.username} left the Jam`, { icon: '👋' });
        break;
        
      case 'SESSION_ENDED':
        set({ sessionCode: null, isHost: false, participants: [], messages: [], sessionQueue: [] });
        toast.error(payload.reason || 'Session ended');
        break;
        
      case 'PLAYBACK_UPDATE':
        // Sync playback with host
        const playerStore = usePlayerStore.getState();
        if (payload.currentTrack && payload.currentTrack.id !== playerStore.currentTrack?.id) {
          playerStore.playTrack(payload.currentTrack, [payload.currentTrack], 0);
        }
        if (payload.isPlaying !== playerStore.isPlaying) {
          if (payload.isPlaying) {
            playerStore.play();
          } else {
            playerStore.pause();
          }
        }
        // Sync time if difference is more than 2 seconds
        if (Math.abs(payload.currentTime - playerStore.currentTime) > 2) {
          playerStore.seekTo(payload.currentTime);
        }
        break;
        
      case 'CHAT_MESSAGE':
        set(state => ({
          messages: [...state.messages, payload].slice(-100) // Keep last 100 messages
        }));
        break;
        
      case 'QUEUE_UPDATED':
        set({ sessionQueue: payload.queue });
        break;
        
      case 'ERROR':
        toast.error(payload.message);
        break;
        
      default:
        console.log('Unknown message type:', type);
    }
  },
  
  // Create a new jam session
  createSession: (userId, username) => {
    const { ws, isConnected } = get();
    if (!isConnected) {
      get().connect();
      // Wait for connection and retry
      setTimeout(() => {
        const { ws: newWs } = get();
        if (newWs && newWs.readyState === WebSocket.OPEN) {
          newWs.send(JSON.stringify({
            type: 'CREATE_SESSION',
            payload: { userId, username }
          }));
        }
      }, 1000);
      return;
    }
    
    ws.send(JSON.stringify({
      type: 'CREATE_SESSION',
      payload: { userId, username }
    }));
  },
  
  // Join an existing session
  joinSession: (code, userId, username) => {
    const { ws, isConnected } = get();
    if (!isConnected) {
      get().connect();
      setTimeout(() => {
        const { ws: newWs } = get();
        if (newWs && newWs.readyState === WebSocket.OPEN) {
          newWs.send(JSON.stringify({
            type: 'JOIN_SESSION',
            payload: { code: code.toUpperCase(), userId, username }
          }));
        }
      }, 1000);
      return;
    }
    
    ws.send(JSON.stringify({
      type: 'JOIN_SESSION',
      payload: { code: code.toUpperCase(), userId, username }
    }));
  },
  
  // Leave current session
  leaveSession: () => {
    const { ws, sessionCode } = get();
    if (ws && sessionCode) {
      ws.send(JSON.stringify({ type: 'LEAVE_SESSION', payload: {} }));
    }
    set({ sessionCode: null, isHost: false, participants: [], messages: [], sessionQueue: [] });
  },
  
  // Sync playback state (host only)
  syncPlayback: (currentTrack, isPlaying, currentTime) => {
    const { ws, isHost, sessionCode } = get();
    if (!ws || !isHost || !sessionCode) return;
    
    ws.send(JSON.stringify({
      type: 'SYNC_PLAYBACK',
      payload: { currentTrack, isPlaying, currentTime }
    }));
  },
  
  // Send chat message
  sendMessage: (text) => {
    const { ws, sessionCode } = get();
    if (!ws || !sessionCode || !text.trim()) return;
    
    ws.send(JSON.stringify({
      type: 'CHAT_MESSAGE',
      payload: { text: text.trim() }
    }));
  },
  
  // Add track to session queue
  addToSessionQueue: (track) => {
    const { ws, sessionCode } = get();
    if (!ws || !sessionCode) return;
    
    ws.send(JSON.stringify({
      type: 'QUEUE_ADD',
      payload: { track }
    }));
  }
}));

export default useJamStore;
