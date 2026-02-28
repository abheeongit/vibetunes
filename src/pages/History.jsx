import { useEffect, useState } from 'react';
import { Clock, Play, Trash2, Loader2, Music2 } from 'lucide-react';
import { historyAPI } from '../services/api';
import usePlayerStore from '../stores/playerStore';
import toast from 'react-hot-toast';

const History = () => {
  const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayerStore();
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const response = await historyAPI.getHistory(100);
      setHistory(response.data.history);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (confirm('Are you sure you want to clear your listening history?')) {
      try {
        await historyAPI.clearHistory();
        setHistory([]);
        toast.success('History cleared');
      } catch (error) {
        toast.error('Failed to clear history');
      }
    }
  };

  const handlePlayTrack = (track, index) => {
    const formattedTrack = {
      id: track.track_id,
      name: track.track_name,
      artist_name: track.artist_name,
      album_name: track.album_name,
      thumbnail: track.thumbnail_url,
      audio_url: track.audio_url,
      duration: track.duration
    };

    const allTracks = history.map(t => ({
      id: t.track_id,
      name: t.track_name,
      artist_name: t.artist_name,
      album_name: t.album_name,
      thumbnail: t.thumbnail_url,
      audio_url: t.audio_url,
      duration: t.duration
    }));

    if (currentTrack?.id === track.track_id) {
      togglePlay();
    } else {
      playTrack(formattedTrack, allTracks, index);
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Group by date
  const groupedHistory = history.reduce((groups, track) => {
    const date = new Date(track.played_at).toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(track);
    return groups;
  }, {});

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-accent-500" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="page-title flex items-center gap-3 mb-2">
            <Clock className="w-10 h-10" />
            Recently Played
          </h1>
          <p className="text-dark-400">{history.length} tracks in your history</p>
        </div>
        
        {history.length > 0 && (
          <button
            onClick={handleClearHistory}
            className="btn-secondary flex items-center gap-2 text-red-400 hover:text-red-300 
                     hover:border-red-500/30"
          >
            <Trash2 className="w-5 h-5" />
            Clear History
          </button>
        )}
      </div>

      {/* History List */}
      {history.length > 0 ? (
        <div className="space-y-8">
          {Object.entries(groupedHistory).map(([date, tracks]) => (
            <div key={date}>
              <h2 className="text-lg font-semibold text-white mb-4 sticky top-0 bg-dark-950/90 
                           backdrop-blur-sm py-2 z-10">
                {date}
              </h2>
              
              <div className="glass-card rounded-2xl overflow-hidden">
                {tracks.map((track, index) => {
                  const isCurrentTrack = currentTrack?.id === track.track_id;
                  const isCurrentlyPlaying = isCurrentTrack && isPlaying;

                  return (
                    <div
                      key={`${track.id}-${index}`}
                      onClick={() => handlePlayTrack(track, history.indexOf(track))}
                      className={`flex items-center gap-4 px-6 py-4 hover:bg-white/5 
                                cursor-pointer group transition-colors border-b border-white/5 last:border-0
                                ${isCurrentTrack ? 'bg-white/5' : ''}`}
                    >
                      {/* Play Icon / Image */}
                      <div className="relative">
                        <img
                          src={track.thumbnail_url || '/placeholder-album.jpg'}
                          alt={track.track_name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <div className={`absolute inset-0 flex items-center justify-center bg-black/40 
                                      rounded-lg transition-opacity ${
                                        isCurrentlyPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                                      }`}>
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
                            <Play className="w-5 h-5 text-white" />
                          )}
                        </div>
                      </div>

                      {/* Track Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className={`font-medium truncate ${isCurrentTrack ? 'text-accent-400' : 'text-white'}`}>
                          {track.track_name}
                        </h4>
                        <p className="text-sm text-dark-400 truncate">{track.artist_name}</p>
                      </div>

                      {/* Album */}
                      <div className="hidden md:block flex-1 min-w-0">
                        <span className="text-dark-400 truncate">{track.album_name || '-'}</span>
                      </div>

                      {/* Time & Duration */}
                      <div className="text-right">
                        <p className="text-sm text-dark-400">{formatTime(track.played_at)}</p>
                        <p className="text-xs text-dark-500">{formatDuration(track.duration)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-card p-12 text-center">
          <Clock className="w-16 h-16 text-dark-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No listening history yet</h3>
          <p className="text-dark-400">Start playing music to see your history here</p>
        </div>
      )}
    </div>
  );
};

export default History;
