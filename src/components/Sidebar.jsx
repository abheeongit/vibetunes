import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Home, Search, Library, Heart, Clock, 
  BarChart3, Sparkles, Plus, LogOut, Music2,
  Compass, ListMusic, Radio, Settings, Users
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
    { path: '/app/friends', icon: Users, label: 'Friends' },
    { path: '/app/library', icon: Library, label: 'Library' },
  ];

  const libraryItems = [
    { path: '/app/liked', icon: Heart, label: 'Liked Songs' },
    { path: '/app/history', icon: Clock, label: 'Recently Played' },
    { path: '/app/mood', icon: Sparkles, label: 'Mood Playlist' },
    { path: '/app/analytics', icon: BarChart3, label: 'Analytics' },
    { path: '/app/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <>
      <aside className="sidebar">
        {/* Logo */}
        <div className="px-4 py-4 border-b border-[var(--glass-border)] flex-shrink-0">
          <div className="flex items-center gap-2.5 group cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-fuchsia-500 to-cyan-500 
                          flex items-center justify-center shadow-lg shadow-fuchsia-500/30
                          group-hover:scale-110 transition-all duration-300">
              <Music2 className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-bold gradient-text">VibeTunes</span>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="px-2 py-2 flex-shrink-0">
          {navItems.map((item, index) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-link group ${isActive ? 'active' : ''}`}
              end={item.path === '/app'}
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              <span className="text-[13px]">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Library Section */}
        <div className="px-2 pt-2 border-t border-[var(--glass-border)] flex-shrink-0">
          <p className="px-2 py-1.5 text-[9px] font-semibold text-[rgb(var(--text-muted))] uppercase tracking-widest">
            Your Library
          </p>
          <nav>
            {libraryItems.map((item, index) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-link group ${isActive ? 'active' : ''}`}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                <span className="text-[13px]">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Playlists Section */}
        <div className="px-2 pt-2 flex-1 overflow-hidden flex flex-col min-h-0">
          <div className="flex items-center justify-between px-2 py-1.5">
            <p className="text-[9px] font-semibold text-[rgb(var(--text-muted))] uppercase tracking-widest">
              Playlists
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="p-1 rounded-md hover:bg-[rgba(var(--text-primary),0.08)] transition-all group"
            >
              <Plus className="w-3.5 h-3.5 text-[rgb(var(--text-muted))] group-hover:text-[rgb(var(--text-primary))]" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto scrollbar-hide">
            {playlists.map((playlist) => (
              <NavLink
                key={playlist.id}
                to={`/app/playlist/${playlist.id}`}
                className={({ isActive }) => `nav-link text-[12px] py-2 ${isActive ? 'active' : ''}`}
              >
                <ListMusic className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">{playlist.name}</span>
              </NavLink>
            ))}
            
            {playlists.length === 0 && (
              <p className="px-2 py-1.5 text-[11px] text-[rgb(var(--text-muted))] italic">No playlists</p>
            )}
          </div>
        </div>

        {/* User Section */}
        <div className="p-2 mt-auto border-t border-[var(--glass-border)] flex-shrink-0">
          <div className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-[rgba(var(--text-primary),0.04)] transition-colors">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-fuchsia-500 to-cyan-500 
                          flex items-center justify-center text-xs font-semibold text-white flex-shrink-0">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-medium truncate text-[rgb(var(--text-primary))]">{user?.username}</p>
              <p className="text-[10px] text-[rgb(var(--text-muted))] truncate">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-md hover:bg-[rgba(var(--text-primary),0.08)] text-[rgb(var(--text-muted))] hover:text-red-400 transition-colors"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Create Playlist Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4 text-[rgb(var(--text-primary))]">Create Playlist</h2>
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
