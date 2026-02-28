import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Play, Pause, Clock, Music2, Shuffle, MoreHorizontal, Edit, Trash2, Loader2 } from 'lucide-react';
import usePlaylistStore from '../stores/playlistStore';
import usePlayerStore from '../stores/playerStore';
import toast from 'react-hot-toast';

const Playlist = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentPlaylist, fetchPlaylist, updatePlaylist, deletePlaylist, removeTrackFromPlaylist, isLoading } = usePlaylistStore();
  const { currentTrack, isPlaying, playTrack, togglePlay, toggleShuffle, shuffle } = usePlayerStore();
  
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');

  useEffect(() => {
    fetchPlaylist(id);
  }, [id]);

  useEffect(() => {
    if (currentPlaylist) {
      setEditName(currentPlaylist.name);
      setEditDescription(currentPlaylist.description || '');
    }
  }, [currentPlaylist]);

  const handlePlayAll = () => {
    if (currentPlaylist?.tracks?.length > 0) {
      const tracks = currentPlaylist.tracks.map(t => ({
        id: t.track_id,
        name: t.track_name,
        artist_name: t.artist_name,
        album_name: t.album_name,
        thumbnail: t.thumbnail_url,
        audio_url: t.audio_url,
        duration: t.duration
      }));
      playTrack(tracks[0], tracks, 0);
    }
  };

  const handleShufflePlay = () => {
    if (!shuffle) toggleShuffle();
    handlePlayAll();
  };

  const handlePlayTrack = (track, index) => {
    const tracks = currentPlaylist.tracks.map(t => ({
      id: t.track_id,
      name: t.track_name,
      artist_name: t.artist_name,
      album_name: t.album_name,
      thumbnail: t.thumbnail_url,
      audio_url: t.audio_url,
      duration: t.duration
    }));

    const formattedTrack = {
      id: track.track_id,
      name: track.track_name,
      artist_name: track.artist_name,
      album_name: track.album_name,
      thumbnail: track.thumbnail_url,
      audio_url: track.audio_url,
      duration: track.duration
    };

    if (currentTrack?.id === track.track_id) {
      togglePlay();
    } else {
      playTrack(formattedTrack, tracks, index);
    }
  };

  const handleRemoveTrack = async (e, trackId) => {
    e.stopPropagation();
    const result = await removeTrackFromPlaylist(id, trackId);
    if (result.success) {
      toast.success('Track removed from playlist');
    } else {
      toast.error('Failed to remove track');
    }
  };

  const handleSaveEdit = async () => {
    const result = await updatePlaylist(id, { name: editName, description: editDescription });
    if (result.success) {
      toast.success('Playlist updated');
      setShowEditModal(false);
    } else {
      toast.error('Failed to update playlist');
    }
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this playlist?')) {
      const result = await deletePlaylist(id);
      if (result.success) {
        toast.success('Playlist deleted');
        navigate('/library');
      } else {
        toast.error('Failed to delete playlist');
      }
    }
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const totalDuration = currentPlaylist?.tracks?.reduce((acc, t) => acc + (t.duration || 0), 0) || 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-accent-500" />
      </div>
    );
  }

  if (!currentPlaylist) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Music2 className="w-16 h-16 text-dark-500 mx-auto mb-4" />
          <p className="text-dark-400">Playlist not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Playlist Header */}
      <div className="flex flex-col lg:flex-row gap-8 mb-8">
        {/* Cover Art */}
        <div className="w-64 h-64 flex-shrink-0">
          <div className="w-full h-full rounded-2xl bg-gradient-to-br from-accent-500/30 via-primary-500/20 to-dark-800 
                        flex items-center justify-center shadow-2xl shadow-accent-500/10 overflow-hidden">
            {currentPlaylist.cover_image ? (
              <img
                src={currentPlaylist.cover_image}
                alt={currentPlaylist.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <Music2 className="w-24 h-24 text-dark-400" />
            )}
          </div>
        </div>

        {/* Playlist Info */}
        <div className="flex flex-col justify-end">
          <span className="text-sm font-medium text-accent-400 mb-2">PLAYLIST</span>
          <h1 className="text-4xl lg:text-5xl font-bold font-display text-white mb-4">
            {currentPlaylist.name}
          </h1>
          
          {currentPlaylist.description && (
            <p className="text-dark-400 mb-4 max-w-xl">{currentPlaylist.description}</p>
          )}
          
          <div className="flex items-center gap-4 text-sm text-dark-400">
            <span>{currentPlaylist.tracks?.length || 0} tracks</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {Math.floor(totalDuration / 60)} min
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={handlePlayAll}
          disabled={!currentPlaylist.tracks?.length}
          className="play-button disabled:opacity-50"
        >
          <Play className="w-7 h-7 text-white ml-1" />
        </button>
        
        <button
          onClick={handleShufflePlay}
          className={`p-3 rounded-full transition-colors ${
            shuffle ? 'text-accent-500 bg-accent-500/10' : 'text-dark-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <Shuffle className="w-6 h-6" />
        </button>
        
        <button
          onClick={() => setShowEditModal(true)}
          className="p-3 rounded-full text-dark-300 hover:text-white hover:bg-white/5 transition-colors"
        >
          <Edit className="w-6 h-6" />
        </button>
        
        <button
          onClick={handleDelete}
          className="p-3 rounded-full text-dark-300 hover:text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <Trash2 className="w-6 h-6" />
        </button>
      </div>

      {/* Track List */}
      {currentPlaylist.tracks?.length > 0 ? (
        <div className="glass-card rounded-2xl overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-[auto_1fr_1fr_auto_auto] gap-4 px-6 py-4 text-sm font-medium text-dark-400 border-b border-white/5">
            <span className="w-8 text-center">#</span>
            <span>Title</span>
            <span>Album</span>
            <span className="w-16 text-center">
              <Clock className="w-4 h-4 mx-auto" />
            </span>
            <span className="w-10"></span>
          </div>

          {/* Tracks */}
          {currentPlaylist.tracks.map((track, index) => {
            const isCurrentTrack = currentTrack?.id === track.track_id;
            const isCurrentlyPlaying = isCurrentTrack && isPlaying;

            return (
              <div
                key={track.id}
                onClick={() => handlePlayTrack(track, index)}
                className={`grid grid-cols-[auto_1fr_1fr_auto_auto] gap-4 px-6 py-3 
                          hover:bg-white/5 cursor-pointer group transition-colors
                          ${isCurrentTrack ? 'bg-white/5' : ''}`}
              >
                {/* Number / Play Icon */}
                <div className="w-8 flex items-center justify-center">
                  {isCurrentlyPlaying ? (
                    <div className="flex gap-0.5 h-4 items-end">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="w-0.5 bg-accent-500 rounded-full animate-pulse"
                          style={{ height: `${30 + Math.random() * 70}%`, animationDelay: `${i * 0.1}s` }}
                        />
                      ))}
                    </div>
                  ) : (
                    <>
                      <span className="group-hover:hidden text-dark-400">{index + 1}</span>
                      <Play className="w-4 h-4 hidden group-hover:block text-white" />
                    </>
                  )}
                </div>

                {/* Title & Artist */}
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={track.thumbnail_url || '/placeholder-album.jpg'}
                    alt={track.track_name}
                    className="w-10 h-10 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <h4 className={`font-medium truncate ${isCurrentTrack ? 'text-accent-400' : 'text-white'}`}>
                      {track.track_name}
                    </h4>
                    <p className="text-sm text-dark-400 truncate">{track.artist_name}</p>
                  </div>
                </div>

                {/* Album */}
                <div className="flex items-center">
                  <span className="text-dark-400 truncate">{track.album_name || '-'}</span>
                </div>

                {/* Duration */}
                <div className="w-16 flex items-center justify-center text-dark-400">
                  {formatDuration(track.duration)}
                </div>

                {/* Actions */}
                <div className="w-10 flex items-center justify-center">
                  <button
                    onClick={(e) => handleRemoveTrack(e, track.id)}
                    className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-red-500/20 
                             text-dark-400 hover:text-red-400 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-card p-12 text-center">
          <Music2 className="w-16 h-16 text-dark-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">This playlist is empty</h3>
          <p className="text-dark-400">Search for tracks and add them to this playlist</p>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content max-w-lg" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-6">Edit Playlist</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="input-field"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">Description</label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="input-field resize-none h-24"
                />
              </div>
            </div>
            
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowEditModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleSaveEdit} className="btn-primary">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Playlist;
