import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Users, Music, Heart, Calendar, MapPin, Globe, Edit2,
  UserPlus, UserCheck, UserX, Clock, ChevronRight, Play,
  Loader2, ArrowLeft, Share2, MessageCircle, Sparkles,
  CheckCircle, XCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useFriendsStore from '../stores/friendsStore';
import useAuthStore from '../stores/authStore';
import usePlayerStore from '../stores/playerStore';

const UserProfile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuthStore();
  const { playTrack } = usePlayerStore();
  const {
    currentProfile,
    isLoadingProfile,
    fetchProfile,
    sendRequest,
    acceptRequest,
    declineRequest,
    removeFriend,
    clearProfile
  } = useFriendsStore();

  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    bio: '',
    location: '',
    website: '',
    favorite_genres: [],
    is_public: true,
    show_listening_activity: true
  });

  useEffect(() => {
    fetchProfile(userId);
    return () => clearProfile();
  }, [userId]);

  useEffect(() => {
    if (currentProfile?.is_own_profile) {
      setEditForm({
        bio: currentProfile.bio || '',
        location: currentProfile.location || '',
        website: currentProfile.website || '',
        favorite_genres: currentProfile.favorite_genres || [],
        is_public: currentProfile.is_public !== false,
        show_listening_activity: currentProfile.show_listening_activity !== false
      });
    }
  }, [currentProfile]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'listening': return 'bg-green-500';
      case 'online': return 'bg-cyan-500';
      case 'idle': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'listening': return 'Listening now';
      case 'online': return 'Online';
      case 'idle': return 'Away';
      default: return 'Offline';
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
  };

  const getTimeSince = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const handleFriendAction = async () => {
    if (!currentProfile) return;
    
    switch (currentProfile.friendship_status) {
      case 'none':
        await sendRequest(currentProfile.id, currentProfile.username);
        fetchProfile(userId);
        break;
      case 'friends':
        await removeFriend(currentProfile.id, currentProfile.username);
        fetchProfile(userId);
        break;
      case 'pending_sent':
        // Cancel - need request ID which we don't have from profile
        break;
      case 'pending_received':
        // Accept with profile id (need to find request id)
        break;
    }
  };

  if (isLoadingProfile) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-fuchsia-500" />
      </div>
    );
  }

  if (!currentProfile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <UserX className="w-16 h-16 text-[rgb(var(--text-muted))] mb-4" />
        <p className="text-[rgb(var(--text-secondary))] mb-4">User not found</p>
        <button
          onClick={() => navigate('/friends')}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-fuchsia-500 text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Friends
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))] transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      {/* Profile Header */}
      <div className="relative overflow-hidden rounded-2xl glass-deep">
        {/* Banner */}
        <div className="h-32 sm:h-48 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-600 via-purple-600 to-cyan-600 opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute top-4 right-4 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute bottom-4 left-4 w-24 h-24 bg-fuchsia-500/20 rounded-full blur-xl" />
        </div>

        {/* Profile Info */}
        <div className="relative px-4 sm:px-6 pb-6">
          {/* Avatar */}
          <div className="absolute -top-16 sm:-top-20 left-4 sm:left-6">
            <div className="relative">
              <img
                src={currentProfile.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentProfile.username}`}
                alt={currentProfile.username}
                className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl object-cover ring-4 ring-[rgb(var(--bg-primary))] shadow-xl"
              />
              {currentProfile.show_listening_activity !== false && (
                <span className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-4 border-[rgb(var(--bg-primary))] ${getStatusColor(currentProfile.listening_status)}`} />
              )}
            </div>
          </div>

          {/* Actions - positioned at top right */}
          <div className="flex justify-end pt-4 gap-2">
            {currentProfile.is_own_profile ? (
              <button
                onClick={() => setShowEditModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg glass text-[rgb(var(--text-primary))] 
                           hover:bg-white/10 transition-colors font-medium"
              >
                <Edit2 className="w-4 h-4" />
                Edit Profile
              </button>
            ) : (
              <>
                {currentProfile.friendship_status === 'none' && (
                  <button
                    onClick={handleFriendAction}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-fuchsia-500 text-white 
                               hover:bg-fuchsia-600 transition-colors font-medium shadow-lg shadow-fuchsia-500/30"
                  >
                    <UserPlus className="w-4 h-4" />
                    Add Friend
                  </button>
                )}
                {currentProfile.friendship_status === 'pending_sent' && (
                  <button
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500/20 text-amber-400 
                               cursor-not-allowed font-medium"
                    disabled
                  >
                    <Clock className="w-4 h-4" />
                    Request Sent
                  </button>
                )}
                {currentProfile.friendship_status === 'pending_received' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => console.log('accept')}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500 text-white 
                                 hover:bg-green-600 transition-colors font-medium"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Accept
                    </button>
                    <button
                      onClick={() => console.log('decline')}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg glass text-[rgb(var(--text-secondary))]
                                 hover:bg-red-500/10 hover:text-red-400 transition-colors font-medium"
                    >
                      <XCircle className="w-4 h-4" />
                      Decline
                    </button>
                  </div>
                )}
                {currentProfile.friendship_status === 'friends' && (
                  <button
                    onClick={handleFriendAction}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/20 text-green-400 
                               hover:bg-red-500/20 hover:text-red-400 transition-colors font-medium group"
                  >
                    <UserCheck className="w-4 h-4 group-hover:hidden" />
                    <UserX className="w-4 h-4 hidden group-hover:block" />
                    <span className="group-hover:hidden">Friends</span>
                    <span className="hidden group-hover:inline">Remove</span>
                  </button>
                )}
                <button className="p-2 rounded-lg glass text-[rgb(var(--text-secondary))] hover:bg-white/10 transition-colors">
                  <Share2 className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* User Info */}
          <div className="mt-8 sm:mt-12 ml-0 sm:ml-40">
            <h1 className="text-2xl sm:text-3xl font-bold text-[rgb(var(--text-primary))]">
              {currentProfile.username}
            </h1>
            
            {currentProfile.show_listening_activity !== false && currentProfile.listening_status === 'listening' && currentProfile.currently_listening && (
              <p className="text-green-400 flex items-center gap-2 mt-1">
                <Music className="w-4 h-4" />
                Listening to: {currentProfile.currently_listening}
              </p>
            )}

            {currentProfile.bio && (
              <p className="text-[rgb(var(--text-secondary))] mt-3 max-w-xl">
                {currentProfile.bio}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-[rgb(var(--text-muted))]">
              {currentProfile.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {currentProfile.location}
                </span>
              )}
              {currentProfile.website && (
                <a 
                  href={currentProfile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-fuchsia-400 hover:text-fuchsia-300"
                >
                  <Globe className="w-4 h-4" />
                  {currentProfile.website.replace(/^https?:\/\//, '')}
                </a>
              )}
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                Joined {formatDate(currentProfile.created_at)}
              </span>
            </div>

            {/* Stats */}
            <div className="flex gap-6 mt-4">
              <div className="text-center">
                <p className="text-xl font-bold text-[rgb(var(--text-primary))]">{currentProfile.stats?.friends || 0}</p>
                <p className="text-sm text-[rgb(var(--text-muted))]">Friends</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold text-[rgb(var(--text-primary))]">{currentProfile.stats?.playlists || 0}</p>
                <p className="text-sm text-[rgb(var(--text-muted))]">Playlists</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold text-[rgb(var(--text-primary))]">{currentProfile.stats?.liked_tracks || 0}</p>
                <p className="text-sm text-[rgb(var(--text-muted))]">Liked</p>
              </div>
            </div>

            {/* Favorite Genres */}
            {currentProfile.favorite_genres && currentProfile.favorite_genres.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {currentProfile.favorite_genres.map((genre, idx) => (
                  <span key={idx} className="px-3 py-1 rounded-full text-xs font-medium bg-fuchsia-500/10 text-fuchsia-400">
                    {genre}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mutual Friends */}
      {!currentProfile.is_own_profile && currentProfile.mutual_friends && currentProfile.mutual_friends.length > 0 && (
        <div className="glass-deep rounded-xl p-4">
          <h3 className="font-semibold text-[rgb(var(--text-primary))] mb-3 flex items-center gap-2">
            <Users className="w-5 h-5 text-fuchsia-400" />
            Mutual Friends ({currentProfile.mutual_friends.length})
          </h3>
          <div className="flex flex-wrap gap-3">
            {currentProfile.mutual_friends.map((friend) => (
              <div
                key={friend.id}
                onClick={() => navigate(`/profile/${friend.id}`)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg glass hover:bg-white/10 cursor-pointer transition-colors"
              >
                <img
                  src={friend.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${friend.username}`}
                  alt={friend.username}
                  className="w-8 h-8 rounded-full object-cover"
                />
                <span className="text-sm font-medium text-[rgb(var(--text-primary))]">{friend.username}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Public Playlists */}
      {currentProfile.playlists && currentProfile.playlists.length > 0 && (
        <div className="glass-deep rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[rgb(var(--text-primary))] flex items-center gap-2">
              <Music className="w-5 h-5 text-purple-400" />
              {currentProfile.is_own_profile ? 'Your Playlists' : 'Public Playlists'}
            </h3>
            <Link 
              to={currentProfile.is_own_profile ? '/library' : '#'}
              className="text-sm text-fuchsia-400 hover:text-fuchsia-300 flex items-center gap-1"
            >
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {currentProfile.playlists.map((playlist) => (
              <Link
                key={playlist.id}
                to={`/playlist/${playlist.id}`}
                className="group"
              >
                <div className="relative aspect-square rounded-xl overflow-hidden mb-2">
                  <img
                    src={playlist.cover_image || 'https://images.unsplash.com/photo-1611339555312-e607c8352fd7?w=300'}
                    alt={playlist.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-fuchsia-500 flex items-center justify-center shadow-lg">
                      <Play className="w-6 h-6 text-white fill-current ml-1" />
                    </div>
                  </div>
                </div>
                <p className="font-medium text-[rgb(var(--text-primary))] truncate text-sm">{playlist.name}</p>
                <p className="text-xs text-[rgb(var(--text-muted))]">{playlist.track_count} tracks</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      {currentProfile.activity && currentProfile.activity.length > 0 && (
        <div className="glass-deep rounded-xl p-4">
          <h3 className="font-semibold text-[rgb(var(--text-primary))] mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            Recent Activity
          </h3>
          <div className="space-y-3">
            {currentProfile.activity.slice(0, 5).map((activity) => (
              <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg glass">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  activity.activity_type === 'liked_track' ? 'bg-pink-500/20' :
                  activity.activity_type === 'created_playlist' ? 'bg-fuchsia-500/20' :
                  activity.activity_type === 'added_friend' ? 'bg-cyan-500/20' :
                  'bg-purple-500/20'
                }`}>
                  {activity.activity_type === 'liked_track' && <Heart className="w-4 h-4 text-pink-400" />}
                  {activity.activity_type === 'created_playlist' && <Music className="w-4 h-4 text-fuchsia-400" />}
                  {activity.activity_type === 'added_friend' && <UserPlus className="w-4 h-4 text-cyan-400" />}
                  {!['liked_track', 'created_playlist', 'added_friend'].includes(activity.activity_type) && 
                    <Sparkles className="w-4 h-4 text-purple-400" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[rgb(var(--text-primary))]">{activity.title}</p>
                  {activity.description && (
                    <p className="text-xs text-[rgb(var(--text-muted))] truncate">{activity.description}</p>
                  )}
                </div>
                <span className="text-xs text-[rgb(var(--text-muted))] whitespace-nowrap">
                  {getTimeSince(activity.created_at)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {showEditModal && currentProfile.is_own_profile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowEditModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-deep rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-xl font-bold text-[rgb(var(--text-primary))] mb-4">Edit Profile</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[rgb(var(--text-secondary))] mb-1">Bio</label>
                  <textarea
                    value={editForm.bio}
                    onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                    placeholder="Tell people about yourself..."
                    rows={3}
                    className="w-full px-4 py-2 rounded-lg glass border border-white/5 text-[rgb(var(--text-primary))]
                               placeholder-[rgb(var(--text-muted))] focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[rgb(var(--text-secondary))] mb-1">Location</label>
                  <input
                    type="text"
                    value={editForm.location}
                    onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                    placeholder="Your city or country"
                    className="w-full px-4 py-2 rounded-lg glass border border-white/5 text-[rgb(var(--text-primary))]
                               placeholder-[rgb(var(--text-muted))] focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[rgb(var(--text-secondary))] mb-1">Website</label>
                  <input
                    type="url"
                    value={editForm.website}
                    onChange={(e) => setEditForm({ ...editForm, website: e.target.value })}
                    placeholder="https://yourwebsite.com"
                    className="w-full px-4 py-2 rounded-lg glass border border-white/5 text-[rgb(var(--text-primary))]
                               placeholder-[rgb(var(--text-muted))] focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50"
                  />
                </div>

                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-medium text-[rgb(var(--text-primary))]">Public Profile</p>
                    <p className="text-sm text-[rgb(var(--text-muted))]">Anyone can see your profile</p>
                  </div>
                  <button
                    onClick={() => setEditForm({ ...editForm, is_public: !editForm.is_public })}
                    className={`w-12 h-6 rounded-full transition-colors ${editForm.is_public ? 'bg-fuchsia-500' : 'bg-white/10'}`}
                  >
                    <span className={`block w-5 h-5 rounded-full bg-white shadow transform transition-transform ${editForm.is_public ? 'translate-x-6' : 'translate-x-0.5'}`} />
                  </button>
                </div>

                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-medium text-[rgb(var(--text-primary))]">Show Listening Activity</p>
                    <p className="text-sm text-[rgb(var(--text-muted))]">Friends can see what you're playing</p>
                  </div>
                  <button
                    onClick={() => setEditForm({ ...editForm, show_listening_activity: !editForm.show_listening_activity })}
                    className={`w-12 h-6 rounded-full transition-colors ${editForm.show_listening_activity ? 'bg-fuchsia-500' : 'bg-white/10'}`}
                  >
                    <span className={`block w-5 h-5 rounded-full bg-white shadow transform transition-transform ${editForm.show_listening_activity ? 'translate-x-6' : 'translate-x-0.5'}`} />
                  </button>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 py-2 rounded-lg glass text-[rgb(var(--text-secondary))] font-medium hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    const { updateProfile } = useFriendsStore.getState();
                    await updateProfile(editForm);
                    setShowEditModal(false);
                    fetchProfile(userId);
                  }}
                  className="flex-1 py-2 rounded-lg bg-fuchsia-500 text-white font-medium hover:bg-fuchsia-600 transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserProfile;
