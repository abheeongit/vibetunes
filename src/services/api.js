import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('vibetunes_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('vibetunes_token');
      localStorage.removeItem('vibetunes_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  logout: () => api.post('/auth/logout'),
};

// Music API
export const musicAPI = {
  search: (query, limit = 20, offset = 0) => 
    api.get('/music/search', { params: { query, limit, offset } }),
  getTrending: (limit = 20) => 
    api.get('/music/trending', { params: { limit } }),
  getByGenre: (genre, limit = 20) => 
    api.get(`/music/genre/${genre}`, { params: { limit } }),
  getTrack: (id) => 
    api.get(`/music/track/${id}`),
  getNewReleases: (limit = 20) => 
    api.get('/music/new-releases', { params: { limit } }),
  getAlbums: (limit = 20) => 
    api.get('/music/albums', { params: { limit } }),
  getAlbumTracks: (id) => 
    api.get(`/music/album/${id}/tracks`),
  getArtists: (limit = 20, search = '') => 
    api.get('/music/artists', { params: { limit, search } }),
  getGenres: () => 
    api.get('/music/genres'),
};

// Playlist API
export const playlistAPI = {
  getAll: () => api.get('/playlists'),
  getOne: (id) => api.get(`/playlists/${id}`),
  create: (data) => api.post('/playlists', data),
  update: (id, data) => api.put(`/playlists/${id}`, data),
  delete: (id) => api.delete(`/playlists/${id}`),
  addTrack: (playlistId, track) => api.post(`/playlists/${playlistId}/tracks`, track),
  removeTrack: (playlistId, trackId) => api.delete(`/playlists/${playlistId}/tracks/${trackId}`),
  reorder: (playlistId, trackIds) => api.put(`/playlists/${playlistId}/reorder`, { trackIds }),
};

// History API
export const historyAPI = {
  recordPlay: (track) => api.post('/history/play', track),
  getHistory: (limit = 50) => api.get('/history', { params: { limit } }),
  getRecent: (limit = 20) => api.get('/history/recent', { params: { limit } }),
  clearHistory: () => api.delete('/history'),
  likeTrack: (track) => api.post('/history/like', track),
  unlikeTrack: (trackId) => api.delete(`/history/like/${trackId}`),
  getLiked: () => api.get('/history/liked'),
  checkLiked: (trackId) => api.get(`/history/liked/${trackId}`),
};

// Analytics API
export const analyticsAPI = {
  getOverview: () => api.get('/analytics'),
  getTopTracks: (limit = 10) => api.get('/analytics/top-tracks', { params: { limit } }),
  getTopGenres: (limit = 10) => api.get('/analytics/top-genres', { params: { limit } }),
  getTopArtists: (limit = 10) => api.get('/analytics/top-artists', { params: { limit } }),
  getActivity: (days = 30) => api.get('/analytics/activity', { params: { days } }),
  getHourlyStats: () => api.get('/analytics/hourly-stats'),
};

// Mood API
export const moodAPI = {
  generatePlaylist: (mood, limit = 20) => api.post('/mood/generate', { mood, limit }),
  getMoods: () => api.get('/mood/moods'),
};

// Recommendations API
export const recommendationsAPI = {
  getRecommendations: (limit = 20) => api.get('/recommendations', { params: { limit } }),
  getSimilarTracks: (trackId, limit = 10) => api.get(`/recommendations/similar/${trackId}`, { params: { limit } }),
  getDiscoverWeekly: (limit = 30) => api.get('/recommendations/discover-weekly', { params: { limit } }),
  getRadio: (trackId, limit = 25) => api.get(`/recommendations/radio/${trackId}`, { params: { limit } }),
};

// Friends API
export const friendsAPI = {
  // Search users
  searchUsers: (query) => api.get('/friends/search', { params: { q: query } }),
  
  // Friends list
  getFriends: () => api.get('/friends'),
  
  // Friend requests
  getRequests: () => api.get('/friends/requests'),
  getSentRequests: () => api.get('/friends/requests/sent'),
  sendRequest: (userId) => api.post(`/friends/request/${userId}`),
  acceptRequest: (requestId) => api.post(`/friends/accept/${requestId}`),
  declineRequest: (requestId) => api.delete(`/friends/request/${requestId}`),
  
  // Remove/unfriend
  removeFriend: (userId) => api.delete(`/friends/${userId}`),
  
  // Profiles
  getProfile: (userId) => api.get(`/friends/profile/${userId}`),
  updateProfile: (data) => api.put('/friends/profile', data),
  updateStatus: (status, currentlyListening) => api.put('/friends/status', { status, currently_listening: currentlyListening }),
  
  // Activity & suggestions
  getActivityFeed: () => api.get('/friends/activity'),
  getSuggestions: () => api.get('/friends/suggestions'),
};

export default api;
