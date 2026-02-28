import { 
  Play, Pause, SkipBack, SkipForward, 
  Volume2, VolumeX, Shuffle, Repeat, Repeat1,
  Heart, ListMusic, Maximize2
} from 'lucide-react';
import usePlayerStore from '../stores/playerStore';
import { useState, useEffect } from 'react';
import { historyAPI } from '../services/api';

const BottomPlayer = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeat,
    togglePlay,
    nextTrack,
    previousTrack,
    seekTo,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
  } = usePlayerStore();

  const [isLiked, setIsLiked] = useState(false);
  const [showQueue, setShowQueue] = useState(false);

  useEffect(() => {
    const checkLiked = async () => {
      if (currentTrack) {
        try {
          const response = await historyAPI.checkLiked(currentTrack.id);
          setIsLiked(response.data.liked);
        } catch (error) {
          console.error('Failed to check liked status');
        }
      }
    };
    checkLiked();
  }, [currentTrack?.id]);

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleProgressClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    seekTo(percent * duration);
  };

  const handleVolumeChange = (e) => {
    setVolume(parseFloat(e.target.value));
  };

  const handleLike = async () => {
    if (!currentTrack) return;
    
    try {
      if (isLiked) {
        await historyAPI.unlikeTrack(currentTrack.id);
        setIsLiked(false);
      } else {
        await historyAPI.likeTrack({
          track_id: currentTrack.id,
          track_name: currentTrack.name,
          artist_name: currentTrack.artist_name,
          album_name: currentTrack.album_name,
          duration: currentTrack.duration,
          thumbnail_url: currentTrack.thumbnail,
          audio_url: currentTrack.audio_url
        });
        setIsLiked(true);
      }
    } catch (error) {
      console.error('Failed to update like status');
    }
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (!currentTrack) {
    return (
      <div className="bottom-player">
        <div className="h-full flex items-center justify-center text-dark-500">
          <p>Select a track to play</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bottom-player">
      <div className="h-full flex items-center px-4">
        {/* Track Info */}
        <div className="flex items-center gap-4 w-80">
          <img
            src={currentTrack.thumbnail || '/placeholder-album.jpg'}
            alt={currentTrack.name}
            className="w-14 h-14 rounded-lg object-cover shadow-lg"
          />
          <div className="min-w-0 flex-1">
            <h4 className="font-medium text-white truncate">{currentTrack.name}</h4>
            <p className="text-sm text-dark-400 truncate">{currentTrack.artist_name}</p>
          </div>
          <button
            onClick={handleLike}
            className={`p-2 rounded-full transition-colors ${
              isLiked ? 'text-accent-500' : 'text-dark-400 hover:text-white'
            }`}
          >
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Player Controls */}
        <div className="flex-1 flex flex-col items-center gap-2 max-w-2xl mx-auto px-4">
          {/* Control Buttons */}
          <div className="flex items-center gap-4">
            <button
              onClick={toggleShuffle}
              className={`p-2 rounded-full transition-colors ${
                shuffle ? 'text-accent-500' : 'text-dark-400 hover:text-white'
              }`}
            >
              <Shuffle className="w-4 h-4" />
            </button>
            
            <button
              onClick={previousTrack}
              className="p-2 text-dark-300 hover:text-white transition-colors"
            >
              <SkipBack className="w-5 h-5" />
            </button>
            
            <button
              onClick={togglePlay}
              className="play-button"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 text-white" />
              ) : (
                <Play className="w-6 h-6 text-white ml-1" />
              )}
            </button>
            
            <button
              onClick={nextTrack}
              className="p-2 text-dark-300 hover:text-white transition-colors"
            >
              <SkipForward className="w-5 h-5" />
            </button>
            
            <button
              onClick={cycleRepeat}
              className={`p-2 rounded-full transition-colors ${
                repeat !== 'off' ? 'text-accent-500' : 'text-dark-400 hover:text-white'
              }`}
            >
              {repeat === 'one' ? (
                <Repeat1 className="w-4 h-4" />
              ) : (
                <Repeat className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Progress Bar */}
          <div className="w-full flex items-center gap-3">
            <span className="text-xs text-dark-400 w-10 text-right">
              {formatTime(currentTime)}
            </span>
            <div
              className="flex-1 progress-bar h-1.5 group"
              onClick={handleProgressClick}
            >
              <div
                className="progress-bar-fill relative"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 
                              bg-white rounded-full opacity-0 group-hover:opacity-100 
                              transition-opacity shadow-lg" />
              </div>
            </div>
            <span className="text-xs text-dark-400 w-10">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Volume & Extra Controls */}
        <div className="flex items-center gap-4 w-80 justify-end">
          <button
            onClick={() => setShowQueue(!showQueue)}
            className="p-2 text-dark-400 hover:text-white transition-colors"
          >
            <ListMusic className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2">
            <button
              onClick={toggleMute}
              className="p-2 text-dark-400 hover:text-white transition-colors"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-5 h-5" />
              ) : (
                <Volume2 className="w-5 h-5" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-24 accent-accent-500"
            />
          </div>
          
          <button className="p-2 text-dark-400 hover:text-white transition-colors">
            <Maximize2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default BottomPlayer;
