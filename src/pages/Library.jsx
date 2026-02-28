import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Library as LibraryIcon, Plus, Music2, Clock, Loader2, Trash2 } from 'lucide-react';
import usePlaylistStore from '../stores/playlistStore';
import toast from 'react-hot-toast';

const Library = () => {
  const navigate = useNavigate();
  const { playlists, fetchPlaylists, createPlaylist, deletePlaylist, isLoading } = usePlaylistStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const handleCreatePlaylist = async () => {
    if (!newPlaylistName.trim()) return;
    
    const result = await createPlaylist(newPlaylistName, newPlaylistDesc);
    if (result.success) {
      toast.success('Playlist created!');
      setShowCreateModal(false);
      setNewPlaylistName('');
      setNewPlaylistDesc('');
      navigate(`/playlist/${result.playlist.id}`);
    } else {
      toast.error('Failed to create playlist');
    }
  };

  const handleDeletePlaylist = async (e, playlistId) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (confirm('Are you sure you want to delete this playlist?')) {
      const result = await deletePlaylist(playlistId);
      if (result.success) {
        toast.success('Playlist deleted');
      } else {
        toast.error('Failed to delete playlist');
      }
    }
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0 min';
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours} hr ${mins} min` : `${mins} min`;
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="page-title flex items-center gap-3">
            <LibraryIcon className="w-10 h-10" />
            Your Library
          </h1>
          <p className="text-dark-400 mt-2">{playlists.length} playlists</p>
        </div>
        
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Create Playlist
        </button>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-accent-500" />
        </div>
      )}

      {/* Playlists Grid */}
      {!isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Create New Card */}
          <button
            onClick={() => setShowCreateModal(true)}
            className="glass-card p-6 min-h-[200px] flex flex-col items-center justify-center
                     hover:bg-dark-800/60 transition-all duration-300 group border-dashed"
          >
            <div className="w-16 h-16 rounded-full bg-dark-700 flex items-center justify-center
                          group-hover:bg-accent-500/20 transition-colors mb-4">
              <Plus className="w-8 h-8 text-dark-400 group-hover:text-accent-400 transition-colors" />
            </div>
            <span className="font-medium text-dark-400 group-hover:text-white transition-colors">
              Create New Playlist
            </span>
          </button>

          {/* Playlist Cards */}
          {playlists.map((playlist) => (
            <Link
              key={playlist.id}
              to={`/playlist/${playlist.id}`}
              className="glass-card p-6 hover:bg-dark-800/60 transition-all duration-300 
                       group cursor-pointer hover:scale-[1.02] relative"
            >
              {/* Delete Button */}
              <button
                onClick={(e) => handleDeletePlaylist(e, playlist.id)}
                className="absolute top-4 right-4 p-2 rounded-lg bg-dark-800/80 opacity-0 
                         group-hover:opacity-100 hover:bg-red-500/20 hover:text-red-400 
                         transition-all z-10"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              {/* Playlist Art */}
              <div className="aspect-square rounded-xl bg-gradient-to-br from-accent-500/30 to-primary-500/30 
                            flex items-center justify-center mb-4 overflow-hidden">
                {playlist.cover_image ? (
                  <img
                    src={playlist.cover_image}
                    alt={playlist.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Music2 className="w-16 h-16 text-dark-400" />
                )}
              </div>

              {/* Playlist Info */}
              <h3 className="font-semibold text-white truncate mb-1 group-hover:text-accent-400 transition-colors">
                {playlist.name}
              </h3>
              
              <div className="flex items-center gap-3 text-sm text-dark-400">
                <span>{playlist.track_count || 0} tracks</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDuration(playlist.total_duration)}
                </span>
              </div>

              {playlist.description && (
                <p className="text-sm text-dark-500 mt-2 line-clamp-2">
                  {playlist.description}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && playlists.length === 0 && (
        <div className="glass-card p-12 text-center">
          <LibraryIcon className="w-16 h-16 text-dark-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No playlists yet</h3>
          <p className="text-dark-400 mb-6">Create your first playlist to get started</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            <Plus className="w-5 h-5 inline mr-2" />
            Create Playlist
          </button>
        </div>
      )}

      {/* Create Playlist Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content max-w-lg" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-6">Create Playlist</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Playlist Name
                </label>
                <input
                  type="text"
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreatePlaylist()}
                  className="input-field"
                  placeholder="My Awesome Playlist"
                  autoFocus
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Description (optional)
                </label>
                <textarea
                  value={newPlaylistDesc}
                  onChange={(e) => setNewPlaylistDesc(e.target.value)}
                  className="input-field resize-none h-24"
                  placeholder="Add a description..."
                />
              </div>
            </div>
            
            <div className="flex gap-3 justify-end mt-6">
              <button
                onClick={() => setShowCreateModal(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePlaylist}
                disabled={!newPlaylistName.trim()}
                className="btn-primary disabled:opacity-50"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Library;
