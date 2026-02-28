import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Home, Search, Library, Heart, Clock, 
  BarChart3, Sparkles, Plus, LogOut, Music2,
  Compass, ListMusic, Radio
} from 'lucide-react';
import useAuthStore from '../stores/authStore';
import usePlaylistStore from '../stores/playlistStore';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const Sidebar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { playlists, fetchPlaylists, createPlaylist } = usePlaylistStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const handleCreatePlaylist = async () => {
    if (!newPlaylistName.trim()) return;
    
    const result = await createPlaylist(newPlaylistName);
    if (result.success) {
      toast.success('Playlist created!');
      setShowCreateModal(false);
      setNewPlaylistName('');
      navigate(`/app/playlist/${result.playlist.id}`);
    } else {
      toast.error('Failed to create playlist');
    }
  };

  const navItems = [
    { path: '/app', icon: Home, label: 'Home' },
    { path: '/app/search', icon: Search, label: 'Search' },
    { path: '/app/explore', icon: Compass, label: 'Explore' },
    { path: '/app/discover', icon: Radio, label: 'For You' },
    { path: '/app/library', icon: Library, label: 'Library' },
  ];

  const libraryItems = [
    { path: '/app/liked', icon: Heart, label: 'Liked Songs' },
    { path: '/app/history', icon: Clock, label: 'Recently Played' },
    { path: '/app/mood', icon: Sparkles, label: 'Mood Playlist' },
    { path: '/app/analytics', icon: BarChart3, label: 'Analytics' },
  ];

  return (
    <>
      <aside className="sidebar">
        {/* Logo */}
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 
                          flex items-center justify-center shadow-lg shadow-accent-500/30">
              <Music2 className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold font-display gradient-text">VibeTunes</span>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              end={item.path === '/app'}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Library Section */}
        <div className="px-4 pt-4 border-t border-white/5">
          <h3 className="px-4 py-2 text-xs font-semibold text-dark-400 uppercase tracking-wider">
            Your Library
          </h3>
          <nav className="space-y-1">
            {libraryItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Playlists Section */}
        <div className="px-4 pt-4 flex-1 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-2">
            <h3 className="text-xs font-semibold text-dark-400 uppercase tracking-wider">
              Playlists
            </h3>
            <button
              onClick={() => setShowCreateModal(true)}
              className="p-1.5 rounded-lg hover:bg-white/5 transition-colors"
            >
              <Plus className="w-4 h-4 text-dark-400 hover:text-white" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto scrollbar-hide space-y-1">
            {playlists.map((playlist) => (
              <NavLink
                key={playlist.id}
                to={`/app/playlist/${playlist.id}`}
                className={({ isActive }) => `nav-link text-sm ${isActive ? 'active' : ''}`}
              >
                <ListMusic className="w-4 h-4" />
                <span className="truncate">{playlist.name}</span>
              </NavLink>
            ))}
            
            {playlists.length === 0 && (
              <p className="px-4 py-2 text-sm text-dark-500">No playlists yet</p>
            )}
          </div>
        </div>

        {/* User Section */}
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 px-4 py-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 
                          flex items-center justify-center text-sm font-semibold">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.username}</p>
              <p className="text-xs text-dark-400 truncate">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg hover:bg-white/5 text-dark-400 hover:text-white transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Create Playlist Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4">Create Playlist</h2>
            <input
              type="text"
              placeholder="Playlist name"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreatePlaylist()}
              className="input-field mb-4"
              autoFocus
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowCreateModal(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePlaylist}
                className="btn-primary"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
