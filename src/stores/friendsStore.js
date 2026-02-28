import { create } from 'zustand';
import { friendsAPI } from '../services/api';
import toast from 'react-hot-toast';

const useFriendsStore = create((set, get) => ({
  // State
  friends: [],
  requests: [],
  sentRequests: [],
  suggestions: [],
  activityFeed: [],
  searchResults: [],
  currentProfile: null,
  
  // Loading states
  isLoading: false,
  isSearching: false,
  isLoadingProfile: false,
  
  // Error
  error: null,

  // Fetch friends list
  fetchFriends: async () => {
    set({ isLoading: true });
    try {
      const response = await friendsAPI.getFriends();
      set({ friends: response.data, isLoading: false });
    } catch (error) {
      console.error('Error fetching friends:', error);
      set({ isLoading: false });
    }
  },

  // Fetch friend requests
  fetchRequests: async () => {
    try {
      const [requests, sentRequests] = await Promise.all([
        friendsAPI.getRequests(),
        friendsAPI.getSentRequests()
      ]);
      set({ 
        requests: requests.data, 
        sentRequests: sentRequests.data 
      });
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
  },

  // Search users
  searchUsers: async (query) => {
    if (!query || query.length < 2) {
      set({ searchResults: [] });
      return;
    }
    
    set({ isSearching: true });
    try {
      const response = await friendsAPI.searchUsers(query);
      set({ searchResults: response.data, isSearching: false });
    } catch (error) {
      console.error('Error searching users:', error);
      set({ isSearching: false, searchResults: [] });
    }
  },

  // Clear search results
  clearSearch: () => set({ searchResults: [] }),

  // Send friend request
  sendRequest: async (userId, username) => {
    try {
      await friendsAPI.sendRequest(userId);
      toast.success(`Friend request sent to ${username}!`);
      
      // Update search results to reflect the change
      const { searchResults, sentRequests } = get();
      set({
        searchResults: searchResults.map(user => 
          user.id === userId 
            ? { ...user, friendship_status: 'pending_sent' }
            : user
        ),
        sentRequests: [...sentRequests, { id: userId, username }]
      });
      
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to send request';
      toast.error(message);
      return { success: false, error: message };
    }
  },

  // Accept friend request
  acceptRequest: async (requestId, username) => {
    try {
      await friendsAPI.acceptRequest(requestId);
      toast.success(`You and ${username} are now friends!`);
      
      // Refresh friends and requests
      get().fetchFriends();
      get().fetchRequests();
      
      return { success: true };
    } catch (error) {
      toast.error('Failed to accept request');
      return { success: false };
    }
  },

  // Decline friend request
  declineRequest: async (requestId) => {
    try {
      await friendsAPI.declineRequest(requestId);
      
      // Remove from requests list
      const { requests } = get();
      set({ requests: requests.filter(r => r.request_id !== requestId) });
      
      return { success: true };
    } catch (error) {
      toast.error('Failed to decline request');
      return { success: false };
    }
  },

  // Cancel sent request
  cancelRequest: async (requestId) => {
    try {
      await friendsAPI.declineRequest(requestId);
      
      // Remove from sent requests list
      const { sentRequests } = get();
      set({ sentRequests: sentRequests.filter(r => r.request_id !== requestId) });
      
      toast.success('Request cancelled');
      return { success: true };
    } catch (error) {
      toast.error('Failed to cancel request');
      return { success: false };
    }
  },

  // Remove friend
  removeFriend: async (userId, username) => {
    try {
      await friendsAPI.removeFriend(userId);
      toast.success(`Removed ${username} from friends`);
      
      // Remove from friends list
      const { friends } = get();
      set({ friends: friends.filter(f => f.id !== userId) });
      
      return { success: true };
    } catch (error) {
      toast.error('Failed to remove friend');
      return { success: false };
    }
  },

  // Fetch user profile
  fetchProfile: async (userId) => {
    set({ isLoadingProfile: true, currentProfile: null });
    try {
      const response = await friendsAPI.getProfile(userId);
      set({ currentProfile: response.data, isLoadingProfile: false });
      return response.data;
    } catch (error) {
      console.error('Error fetching profile:', error);
      set({ isLoadingProfile: false });
      toast.error('Failed to load profile');
      return null;
    }
  },

  // Update own profile
  updateProfile: async (data) => {
    try {
      await friendsAPI.updateProfile(data);
      toast.success('Profile updated!');
      return { success: true };
    } catch (error) {
      toast.error('Failed to update profile');
      return { success: false };
    }
  },

  // Update listening status
  updateStatus: async (status, currentlyListening = null) => {
    try {
      await friendsAPI.updateStatus(status, currentlyListening);
    } catch (error) {
      // Silent fail - non-critical
      console.error('Error updating status:', error);
    }
  },

  // Fetch activity feed
  fetchActivityFeed: async () => {
    try {
      const response = await friendsAPI.getActivityFeed();
      set({ activityFeed: response.data });
    } catch (error) {
      console.error('Error fetching activity:', error);
    }
  },

  // Fetch friend suggestions
  fetchSuggestions: async () => {
    try {
      const response = await friendsAPI.getSuggestions();
      set({ suggestions: response.data });
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    }
  },

  // Clear current profile
  clearProfile: () => set({ currentProfile: null }),

  // Get online friends
  getOnlineFriends: () => {
    const { friends } = get();
    return friends.filter(f => 
      f.listening_status === 'listening' || 
      f.listening_status === 'online'
    );
  },

  // Get request count (for badge)
  getRequestCount: () => {
    const { requests } = get();
    return requests.length;
  },
}));

export default useFriendsStore;
