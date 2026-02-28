import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, Search, UserPlus, UserCheck, UserX, Clock, 
  Music, Loader2, CheckCircle, XCircle, ChevronRight,
  Heart, Sparkles, Activity, MessageCircle
} from 'lucide-react';
import useFriendsStore from '../stores/friendsStore';
import useAuthStore from '../stores/authStore';

const Friends = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    friends,
    requests,
    sentRequests,
    suggestions,
    activityFeed,
    searchResults,
    isLoading,
    isSearching,
    fetchFriends,
    fetchRequests,
    fetchSuggestions,
    fetchActivityFeed,
    searchUsers,
    clearSearch,
    sendRequest,
    acceptRequest,
    declineRequest,
    cancelRequest,
    removeFriend,
  } = useFriendsStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('friends');

  useEffect(() => {
    fetchFriends();
    fetchRequests();
    fetchSuggestions();
    fetchActivityFeed();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      searchUsers(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleViewProfile = (userId) => {
    navigate(`/profile/${userId}`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'listening': return 'bg-green-500';
      case 'online': return 'bg-cyan-500';
      case 'idle': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getTimeSince = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'liked_track': return <Heart className="w-4 h-4 text-pink-400" />;
      case 'created_playlist': return <Music className="w-4 h-4 text-fuchsia-400" />;
      case 'added_friend': return <UserPlus className="w-4 h-4 text-cyan-400" />;
      case 'started_listening': return <Activity className="w-4 h-4 text-green-400" />;
      default: return <Sparkles className="w-4 h-4 text-purple-400" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl glass-deep p-6 morph-bg">
        <div className="absolute top-0 right-0 w-64 h-64 bg-fuchsia-500/20 rounded-full blur-3xl float-slow" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-cyan-500/15 rounded-full blur-3xl float-medium" />
        
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center shadow-lg shadow-fuchsia-500/30">
            <Users className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[rgb(var(--text-primary))]">Friends</h1>
            <p className="text-[rgb(var(--text-secondary))]">
              Connect, share music, and vibe together
            </p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          {isSearching ? (
            <Loader2 className="w-5 h-5 text-[rgb(var(--text-muted))] animate-spin" />
          ) : (
            <Search className="w-5 h-5 text-[rgb(var(--text-muted))]" />
          )}
        </div>
        <input
          type="text"
          placeholder="Search for friends by username or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 rounded-xl glass-deep border border-white/5 
                     text-[rgb(var(--text-primary))] placeholder-[rgb(var(--text-muted))]
                     focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 focus:border-fuchsia-500/30
                     transition-all duration-200"
        />
        {searchQuery && (
          <button
            onClick={() => { setSearchQuery(''); clearSearch(); }}
            className="absolute inset-y-0 right-4 flex items-center text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text-primary))]"
          >
            <XCircle className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="glass-deep rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-medium text-[rgb(var(--text-secondary))] flex items-center gap-2">
            <Search className="w-4 h-4" />
            Search Results
          </h3>
          <div className="space-y-2">
            {searchResults.map((user) => (
              <div 
                key={user.id}
                className="flex items-center justify-between p-3 rounded-lg glass hover:bg-white/5 transition-colors cursor-pointer"
                onClick={() => handleViewProfile(user.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
                      alt={user.username}
                      className="w-12 h-12 rounded-full object-cover ring-2 ring-white/10"
                    />
                    <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[rgb(var(--bg-primary))] ${getStatusColor(user.listening_status)}`} />
                  </div>
                  <div>
                    <p className="font-medium text-[rgb(var(--text-primary))]">{user.username}</p>
                    <p className="text-sm text-[rgb(var(--text-muted))]">
                      {user.currently_listening || user.bio?.slice(0, 40) || `${user.friend_count || 0} friends`}
                    </p>
                  </div>
                </div>
                
                <div onClick={(e) => e.stopPropagation()}>
                  {user.friendship_status === 'friends' && (
                    <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-500/10 text-green-400 text-sm">
                      <UserCheck className="w-4 h-4" />
                      Friends
                    </span>
                  )}
                  {user.friendship_status === 'pending_sent' && (
                    <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-400 text-sm">
                      <Clock className="w-4 h-4" />
                      Pending
                    </span>
                  )}
                  {user.friendship_status === 'pending_received' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => acceptRequest(user.id, user.username)}
                        className="p-1.5 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors"
                      >
                        <CheckCircle className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => declineRequest(user.id)}
                        className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                      >
                        <XCircle className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                  {user.friendship_status === 'none' && (
                    <button
                      onClick={() => sendRequest(user.id, user.username)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-fuchsia-500/10 text-fuchsia-400 
                                 hover:bg-fuchsia-500/20 transition-colors text-sm font-medium"
                    >
                      <UserPlus className="w-4 h-4" />
                      Add
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {[
          { id: 'friends', label: 'Friends', count: friends.length },
          { id: 'requests', label: 'Requests', count: requests.length },
          { id: 'activity', label: 'Activity', count: null },
          { id: 'suggestions', label: 'Discover', count: null },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all whitespace-nowrap
              ${activeTab === tab.id 
                ? 'bg-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/30' 
                : 'glass text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))] hover:bg-white/5'
              }`}
          >
            {tab.label}
            {tab.count !== null && tab.count > 0 && (
              <span className={`px-1.5 py-0.5 text-xs rounded-full ${
                activeTab === tab.id ? 'bg-white/20' : 'bg-fuchsia-500/20 text-fuchsia-400'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content based on active tab */}
      <div className="glass-deep rounded-xl p-4">
        {/* Friends Tab */}
        {activeTab === 'friends' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-[rgb(var(--text-primary))]">
                Your Friends ({friends.length})
              </h3>
              {friends.filter(f => f.listening_status === 'listening').length > 0 && (
                <span className="text-sm text-green-400 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  {friends.filter(f => f.listening_status === 'listening').length} listening now
                </span>
              )}
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-fuchsia-500" />
              </div>
            ) : friends.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 mx-auto text-[rgb(var(--text-muted))] mb-4 opacity-50" />
                <p className="text-[rgb(var(--text-secondary))] mb-2">No friends yet</p>
                <p className="text-sm text-[rgb(var(--text-muted))]">
                  Search for users above to start connecting!
                </p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {friends.map((friend) => (
                  <div
                    key={friend.id}
                    className="group relative p-4 rounded-xl glass hover:bg-white/5 transition-all cursor-pointer"
                    onClick={() => handleViewProfile(friend.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={friend.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${friend.username}`}
                          alt={friend.username}
                          className="w-14 h-14 rounded-xl object-cover ring-2 ring-white/10 group-hover:ring-fuchsia-500/30 transition-all"
                        />
                        <span className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[rgb(var(--bg-primary))] ${getStatusColor(friend.listening_status)}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-[rgb(var(--text-primary))] truncate">
                          {friend.username}
                        </p>
                        {friend.listening_status === 'listening' && friend.currently_listening ? (
                          <p className="text-sm text-green-400 truncate flex items-center gap-1">
                            <Music className="w-3 h-3 flex-shrink-0" />
                            {friend.currently_listening}
                          </p>
                        ) : (
                          <p className="text-sm text-[rgb(var(--text-muted))] truncate">
                            {friend.bio || 'VibeTunes user'}
                          </p>
                        )}
                      </div>
                      <ChevronRight className="w-5 h-5 text-[rgb(var(--text-muted))] opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Requests Tab */}
        {activeTab === 'requests' && (
          <div className="space-y-6">
            {/* Received Requests */}
            <div>
              <h3 className="font-semibold text-[rgb(var(--text-primary))] mb-3 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-fuchsia-400" />
                Pending Requests ({requests.length})
              </h3>
              {requests.length === 0 ? (
                <p className="text-[rgb(var(--text-muted))] text-sm py-4">No pending requests</p>
              ) : (
                <div className="space-y-2">
                  {requests.map((request) => (
                    <div 
                      key={request.request_id}
                      className="flex items-center justify-between p-3 rounded-lg glass"
                    >
                      <div 
                        className="flex items-center gap-3 cursor-pointer flex-1"
                        onClick={() => handleViewProfile(request.id)}
                      >
                        <img
                          src={request.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${request.username}`}
                          alt={request.username}
                          className="w-12 h-12 rounded-full object-cover ring-2 ring-white/10"
                        />
                        <div>
                          <p className="font-medium text-[rgb(var(--text-primary))]">{request.username}</p>
                          <p className="text-sm text-[rgb(var(--text-muted))]">
                            {getTimeSince(request.requested_at)}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => acceptRequest(request.request_id, request.username)}
                          className="px-4 py-2 rounded-lg bg-fuchsia-500 text-white font-medium text-sm
                                     hover:bg-fuchsia-600 transition-colors shadow-lg shadow-fuchsia-500/20"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => declineRequest(request.request_id)}
                          className="px-4 py-2 rounded-lg glass text-[rgb(var(--text-secondary))] font-medium text-sm
                                     hover:bg-red-500/10 hover:text-red-400 transition-colors"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sent Requests */}
            <div>
              <h3 className="font-semibold text-[rgb(var(--text-primary))] mb-3 flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-400" />
                Sent Requests ({sentRequests.length})
              </h3>
              {sentRequests.length === 0 ? (
                <p className="text-[rgb(var(--text-muted))] text-sm py-4">No sent requests</p>
              ) : (
                <div className="space-y-2">
                  {sentRequests.map((request) => (
                    <div 
                      key={request.request_id}
                      className="flex items-center justify-between p-3 rounded-lg glass"
                    >
                      <div 
                        className="flex items-center gap-3 cursor-pointer flex-1"
                        onClick={() => handleViewProfile(request.id)}
                      >
                        <img
                          src={request.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${request.username}`}
                          alt={request.username}
                          className="w-12 h-12 rounded-full object-cover ring-2 ring-white/10"
                        />
                        <div>
                          <p className="font-medium text-[rgb(var(--text-primary))]">{request.username}</p>
                          <p className="text-sm text-amber-400">Pending...</p>
                        </div>
                      </div>
                      <button
                        onClick={() => cancelRequest(request.request_id)}
                        className="px-4 py-2 rounded-lg glass text-[rgb(var(--text-secondary))] font-medium text-sm
                                   hover:bg-red-500/10 hover:text-red-400 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Activity Tab */}
        {activeTab === 'activity' && (
          <div className="space-y-3">
            <h3 className="font-semibold text-[rgb(var(--text-primary))] mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-purple-400" />
              Friend Activity
            </h3>
            {activityFeed.length === 0 ? (
              <div className="text-center py-12">
                <Activity className="w-16 h-16 mx-auto text-[rgb(var(--text-muted))] mb-4 opacity-50" />
                <p className="text-[rgb(var(--text-secondary))]">No activity yet</p>
                <p className="text-sm text-[rgb(var(--text-muted))]">
                  Activity from your friends will appear here
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {activityFeed.map((activity) => (
                  <div 
                    key={activity.id}
                    className="flex items-start gap-3 p-3 rounded-lg glass hover:bg-white/5 transition-colors cursor-pointer"
                    onClick={() => handleViewProfile(activity.user_id)}
                  >
                    <img
                      src={activity.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${activity.username}`}
                      alt={activity.username}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-white/10"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-[rgb(var(--text-primary))]">{activity.username}</p>
                        {getActivityIcon(activity.activity_type)}
                      </div>
                      <p className="text-sm text-[rgb(var(--text-secondary))]">{activity.title}</p>
                      {activity.description && (
                        <p className="text-sm text-[rgb(var(--text-muted))] truncate">{activity.description}</p>
                      )}
                    </div>
                    <span className="text-xs text-[rgb(var(--text-muted))] whitespace-nowrap">
                      {getTimeSince(activity.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Suggestions Tab */}
        {activeTab === 'suggestions' && (
          <div className="space-y-3">
            <h3 className="font-semibold text-[rgb(var(--text-primary))] mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              People You May Know
            </h3>
            {suggestions.length === 0 ? (
              <div className="text-center py-12">
                <Sparkles className="w-16 h-16 mx-auto text-[rgb(var(--text-muted))] mb-4 opacity-50" />
                <p className="text-[rgb(var(--text-secondary))]">No suggestions yet</p>
                <p className="text-sm text-[rgb(var(--text-muted))]">
                  Add more friends to see suggestions based on mutual connections
                </p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {suggestions.map((user) => (
                  <div
                    key={user.id}
                    className="p-4 rounded-xl glass hover:bg-white/5 transition-all"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <img
                        src={user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
                        alt={user.username}
                        className="w-14 h-14 rounded-xl object-cover ring-2 ring-white/10 cursor-pointer"
                        onClick={() => handleViewProfile(user.id)}
                      />
                      <div className="flex-1 min-w-0">
                        <p 
                          className="font-medium text-[rgb(var(--text-primary))] truncate cursor-pointer hover:text-fuchsia-400"
                          onClick={() => handleViewProfile(user.id)}
                        >
                          {user.username}
                        </p>
                        <p className="text-sm text-fuchsia-400 flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {user.mutual_friend_count} mutual friend{user.mutual_friend_count !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    {user.bio && (
                      <p className="text-sm text-[rgb(var(--text-muted))] mb-3 line-clamp-2">{user.bio}</p>
                    )}
                    <button
                      onClick={() => sendRequest(user.id, user.username)}
                      className="w-full py-2 rounded-lg bg-fuchsia-500/10 text-fuchsia-400 font-medium text-sm
                                 hover:bg-fuchsia-500 hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                      <UserPlus className="w-4 h-4" />
                      Add Friend
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Friends;
