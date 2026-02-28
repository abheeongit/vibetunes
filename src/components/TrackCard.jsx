import { Play, Pause, MoreHorizontal, Plus, Heart } from 'lucide-react';
import usePlayerStore from '../stores/playerStore';
import usePlaylistStore from '../stores/playlistStore';
import { useState } from 'react';
import toast from 'react-hot-toast';

const TrackCard = ({ track, tracks = [], index = 0, showArtist = true, compact = false }) => {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayerStore();
  const { playlists, addTrackToPlaylist } = usePlaylistStore();
  const [showMenu, setShowMenu] = useState(false);
  const [showPlaylistMenu, setShowPlaylistMenu] = useState(false);

  const isCurrentTrack = currentTrack?.id === track.id;
  const isCurrentlyPlaying = isCurrentTrack && isPlaying;

  const handlePlay = () => {
    if (isCurrentTrack) {
      togglePlay();
    } else {
      playTrack(track, tracks.length > 0 ? tracks : [track], index);
    }
  };

  const handleAddToPlaylist = async (playlistId) => {
    const result = await addTrackToPlaylist(playlistId, track);
    if (result.success) {
      toast.success('Added to playlist!');
    } else {
      toast.error('Failed to add to playlist');
    }
    setShowPlaylistMenu(false);
    setShowMenu(false);
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (compact) {
    return (
      <div className={`group track-card-compact ${isCurrentTrack ? 'bg-white/5' : ''}`}>
        <div className="relative">
          <img
            src={track.thumbnail || '/placeholder-album.jpg'}
            alt={track.name}
            className="w-12 h-12 rounded-lg object-cover"
          />
          <button
            onClick={handlePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/40 
                     opacity-0 group-hover:opacity-100 rounded-lg transition-opacity"
          >
            {isCurrentlyPlaying ? (
              <Pause className="w-5 h-5 text-white" />
            ) : (
              <Play className="w-5 h-5 text-white ml-0.5" />
            )}
          </button>
        </div>
        
        <div className="flex-1 min-w-0">
          <h4 className={`font-medium truncate ${isCurrentTrack ? 'text-accent-400' : 'text-white'}`}>
            {track.name}
          </h4>
          {showArtist && (
            <p className="text-sm text-dark-400 truncate">{track.artist_name}</p>
          )}
        </div>
        
        <span className="text-sm text-dark-400 hidden sm:block">
          {formatDuration(track.duration)}
        </span>
        
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 text-dark-400 opacity-0 group-hover:opacity-100 
                     hover:text-white transition-all"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
          
          {showMenu && (
            <div className="absolute right-0 top-full mt-1 w-48 glass-card py-2 z-50 shadow-2xl">
              <button
                onClick={() => setShowPlaylistMenu(!showPlaylistMenu)}
                className="dropdown-item w-full text-left"
              >
                <Plus className="w-4 h-4" />
                Add to Playlist
              </button>
              
              {showPlaylistMenu && (
                <div className="px-2 py-1 space-y-1">
                  {playlists.map((playlist) => (
                    <button
                      key={playlist.id}
                      onClick={() => handleAddToPlaylist(playlist.id)}
                      className="w-full px-3 py-1.5 text-sm text-left hover:bg-white/5 
                               rounded-lg transition-colors truncate"
                    >
                      {playlist.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="group track-card" onClick={handlePlay}>
      <div className="relative mb-4">
        <img
          src={track.thumbnail || '/placeholder-album.jpg'}
          alt={track.name}
          className="w-full aspect-square object-cover album-art"
        />
        <div className="absolute bottom-2 right-2 play-button-sm">
          {isCurrentlyPlaying ? (
            <Pause className="w-5 h-5 text-white" />
          ) : (
            <Play className="w-5 h-5 text-white ml-0.5" />
          )}
        </div>
        
        {isCurrentlyPlaying && (
          <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 
                        bg-accent-500/90 rounded-full">
            <div className="flex gap-0.5 h-3 items-end">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="w-0.5 bg-white rounded-full animate-pulse"
                  style={{ 
                    height: `${Math.random() * 100}%`,
                    animationDelay: `${i * 0.1}s` 
                  }}
                />
              ))}
            </div>
            <span className="text-[10px] font-medium">PLAYING</span>
          </div>
        )}
      </div>
      
      <h4 className={`font-semibold truncate mb-1 ${isCurrentTrack ? 'text-accent-400' : 'text-white'}`}>
        {track.name}
      </h4>
      {showArtist && (
        <p className="text-sm text-dark-400 truncate">{track.artist_name}</p>
      )}
    </div>
  );
};

export default TrackCard;
