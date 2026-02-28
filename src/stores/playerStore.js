import { create } from 'zustand';
import { historyAPI } from '../services/api';

const usePlayerStore = create((set, get) => ({
  // Current track
  currentTrack: null,
  isPlaying: false,
  
  // Audio state
  currentTime: 0,
  duration: 0,
  volume: parseFloat(localStorage.getItem('vibetunes_volume')) || 0.7,
  isMuted: false,
  
  // Queue
  queue: [],
  queueIndex: 0,
  
  // Shuffle & Repeat
  shuffle: false,
  repeat: 'off', // 'off', 'all', 'one'
  
  // Audio element reference
  audioRef: null,

  // Set audio ref
  setAudioRef: (ref) => set({ audioRef: ref }),

  // Play a track
  playTrack: (track, queue = [], index = 0) => {
    const state = get();
    
    // If same track, toggle play/pause
    if (state.currentTrack?.id === track.id) {
      state.togglePlay();
      return;
    }

    set({
      currentTrack: track,
      queue: queue.length > 0 ? queue : [track],
      queueIndex: index,
      isPlaying: true,
      currentTime: 0,
    });

    // Record play in history
    if (localStorage.getItem('vibetunes_token')) {
      historyAPI.recordPlay({
        track_id: track.id,
        track_name: track.name,
        artist_name: track.artist_name,
        album_name: track.album_name,
        duration: track.duration,
        thumbnail_url: track.thumbnail,
        audio_url: track.audio_url,
        genre: track.genre,
        listened_duration: track.duration
      }).catch(console.error);
    }
  },

  // Toggle play/pause
  togglePlay: () => {
    const state = get();
    if (state.audioRef) {
      if (state.isPlaying) {
        state.audioRef.pause();
      } else {
        state.audioRef.play();
      }
    }
    set({ isPlaying: !state.isPlaying });
  },

  // Pause
  pause: () => {
    const state = get();
    if (state.audioRef) {
      state.audioRef.pause();
    }
    set({ isPlaying: false });
  },

  // Resume
  play: () => {
    const state = get();
    if (state.audioRef && state.currentTrack) {
      state.audioRef.play();
    }
    set({ isPlaying: true });
  },

  // Next track
  nextTrack: () => {
    const state = get();
    if (state.queue.length === 0) return;

    let nextIndex;
    
    if (state.shuffle) {
      nextIndex = Math.floor(Math.random() * state.queue.length);
    } else {
      nextIndex = state.queueIndex + 1;
      if (nextIndex >= state.queue.length) {
        if (state.repeat === 'all') {
          nextIndex = 0;
        } else {
          return; // End of queue
        }
      }
    }

    const nextTrack = state.queue[nextIndex];
    if (nextTrack) {
      set({
        currentTrack: nextTrack,
        queueIndex: nextIndex,
        currentTime: 0,
        isPlaying: true,
      });
    }
  },

  // Previous track
  previousTrack: () => {
    const state = get();
    if (state.queue.length === 0) return;

    // If more than 3 seconds in, restart current track
    if (state.currentTime > 3) {
      state.seekTo(0);
      return;
    }

    let prevIndex = state.queueIndex - 1;
    if (prevIndex < 0) {
      if (state.repeat === 'all') {
        prevIndex = state.queue.length - 1;
      } else {
        prevIndex = 0;
      }
    }

    const prevTrack = state.queue[prevIndex];
    if (prevTrack) {
      set({
        currentTrack: prevTrack,
        queueIndex: prevIndex,
        currentTime: 0,
        isPlaying: true,
      });
    }
  },

  // Seek to position
  seekTo: (time) => {
    const state = get();
    if (state.audioRef) {
      state.audioRef.currentTime = time;
    }
    set({ currentTime: time });
  },

  // Update current time
  setCurrentTime: (time) => set({ currentTime: time }),

  // Set duration
  setDuration: (duration) => set({ duration }),

  // Set volume
  setVolume: (volume) => {
    localStorage.setItem('vibetunes_volume', volume);
    set({ volume, isMuted: volume === 0 });
  },

  // Toggle mute
  toggleMute: () => {
    const state = get();
    set({ isMuted: !state.isMuted });
  },

  // Toggle shuffle
  toggleShuffle: () => {
    const state = get();
    set({ shuffle: !state.shuffle });
  },

  // Cycle repeat mode
  cycleRepeat: () => {
    const state = get();
    const modes = ['off', 'all', 'one'];
    const currentIndex = modes.indexOf(state.repeat);
    const nextIndex = (currentIndex + 1) % modes.length;
    set({ repeat: modes[nextIndex] });
  },

  // Handle track end
  handleTrackEnd: () => {
    const state = get();
    if (state.repeat === 'one') {
      state.seekTo(0);
      state.play();
    } else {
      state.nextTrack();
    }
  },

  // Add to queue
  addToQueue: (track) => {
    const state = get();
    set({ queue: [...state.queue, track] });
  },

  // Remove from queue
  removeFromQueue: (index) => {
    const state = get();
    const newQueue = state.queue.filter((_, i) => i !== index);
    set({ queue: newQueue });
  },

  // Clear queue
  clearQueue: () => {
    set({ queue: [], queueIndex: 0 });
  },

  // Set queue
  setQueue: (queue, index = 0) => {
    set({ queue, queueIndex: index });
  },
}));

export default usePlayerStore;
