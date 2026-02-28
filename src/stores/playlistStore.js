import { create } from 'zustand';
import { playlistAPI } from '../services/api';

const usePlaylistStore = create((set, get) => ({
  playlists: [],
  currentPlaylist: null,
  isLoading: false,
  error: null,

  fetchPlaylists: async () => {
    set({ isLoading: true });
    try {
      const response = await playlistAPI.getAll();
      set({ playlists: response.data.playlists, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchPlaylist: async (id) => {
    set({ isLoading: true });
    try {
      const response = await playlistAPI.getOne(id);
      set({ 
        currentPlaylist: {
          ...response.data.playlist,
          tracks: response.data.tracks
        },
        isLoading: false 
      });
      return response.data;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      return null;
    }
  },

  createPlaylist: async (name, description = '') => {
    try {
      const response = await playlistAPI.create({ name, description });
      const newPlaylist = response.data.playlist;
      set({ playlists: [newPlaylist, ...get().playlists] });
      return { success: true, playlist: newPlaylist };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  updatePlaylist: async (id, data) => {
    try {
      const response = await playlistAPI.update(id, data);
      const updatedPlaylist = response.data.playlist;
      set({
        playlists: get().playlists.map(p => 
          p.id === id ? updatedPlaylist : p
        ),
        currentPlaylist: get().currentPlaylist?.id === id 
          ? { ...get().currentPlaylist, ...updatedPlaylist }
          : get().currentPlaylist
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  deletePlaylist: async (id) => {
    try {
      await playlistAPI.delete(id);
      set({
        playlists: get().playlists.filter(p => p.id !== id),
        currentPlaylist: get().currentPlaylist?.id === id 
          ? null 
          : get().currentPlaylist
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  addTrackToPlaylist: async (playlistId, track) => {
    try {
      const trackData = {
        track_id: track.id,
        track_name: track.name,
        artist_name: track.artist_name,
        album_name: track.album_name,
        duration: track.duration,
        thumbnail_url: track.thumbnail,
        audio_url: track.audio_url
      };
      
      const response = await playlistAPI.addTrack(playlistId, trackData);
      
      // Update current playlist if viewing it
      if (get().currentPlaylist?.id === playlistId) {
        set({
          currentPlaylist: {
            ...get().currentPlaylist,
            tracks: [...(get().currentPlaylist.tracks || []), response.data.track]
          }
        });
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  removeTrackFromPlaylist: async (playlistId, trackId) => {
    try {
      await playlistAPI.removeTrack(playlistId, trackId);
      
      if (get().currentPlaylist?.id === playlistId) {
        set({
          currentPlaylist: {
            ...get().currentPlaylist,
            tracks: get().currentPlaylist.tracks.filter(t => t.id !== trackId)
          }
        });
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  clearCurrentPlaylist: () => set({ currentPlaylist: null }),
}));

export default usePlaylistStore;
