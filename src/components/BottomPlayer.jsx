import { 
  Play, Pause, SkipBack, SkipForward, 
  Volume2, VolumeX, Shuffle, Repeat, Repeat1,
  Heart, ListMusic, Maximize2, Timer, Users
} from 'lucide-react';
import usePlayerStore from '../stores/playerStore';
import useJamStore from '../stores/jamStore';
import { useState, useEffect } from 'react';
import { historyAPI } from '../services/api';
import QueuePanel from './QueuePanel';
import JamPanel from './JamPanel';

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
    setSleepTimer,
    sleepTimerEnd,
  } = usePlayerStore();
  
  const { sessionCode } = useJamStore();

  const [isLiked, setIsLiked] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const [showJam, setShowJam] = useState(false);
  const [showSleepTimer, setShowSleepTimer] = useState(false);
  const [sleepRemaining, setSleepRemaining] = useState(null);

  // Sleep timer countdown
  useEffect(() => {
    if (!sleepTimerEnd) {
      setSleepRemaining(null);
      return;
    }
    
    const interval = setInterval(() => {
      const remaining = Math.max(0, sleepTimerEnd - Date.now());
      setSleepRemaining(Math.ceil(remaining / 1000 / 60));
      if (remaining <= 0) {
        setSleepRemaining(null);
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [sleepTimerEnd]);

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
        <div className="w-full h-full flex items-center justify-center text-[rgb(var(--text-muted))]">
          <p className="text-sm">Select a track to play</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bottom-player">
      {/* Animated gradient border on top */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-fuchsia-500/50 to-transparent" />
      
      <div className="w-full h-full flex items-center px-5">
        {/* Track Info */}
        <div className="flex items-center gap-3 w-72 flex-shrink-0">
          <div className="relative group">
            <img
              src={currentTrack.thumbnail || '/placeholder-album.jpg'}
              alt={currentTrack.name}
              className="w-14 h-14 rounded-lg object-cover shadow-lg flex-shrink-0 
                       transition-transform duration-300 group-hover:scale-105"
            />
            {isPlaying && (
              <div className="absolute inset-0 rounded-lg bg-black/30 flex items-center justify-center">
                <div className="flex gap-0.5 h-4 items-end">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="w-0.5 bg-white rounded-full music-bar"
                      style={{ height: `${6 + i * 3}px`, animationDelay: `${i * 0.1}s` }}
                    />
                  ))}
                </div>
              </div>
            )}
            {/* Glow effect when playing */}
            {isPlaying && (
              <div className="absolute -inset-1 bg-gradient-to-r from-fuchsia-500/30 to-cyan-500/30 
                            rounded-xl blur-md -z-10 animate-pulse" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-medium text-sm text-[rgb(var(--text-primary))] truncate 
                         hover:text-fuchsia-400 transition-colors cursor-pointer">
              {currentTrack.name}
            </h4>
            <p className="text-xs text-[rgb(var(--text-muted))] truncate hover:text-[rgb(var(--text-secondary))] 
                        transition-colors cursor-pointer">
              {currentTrack.artist_name}
            </p>
          </div>
          <button
            onClick={handleLike}
            className={`p-2 rounded-full transition-all duration-300 hover:scale-125 active:scale-95 ${
              isLiked 
                ? 'text-fuchsia-500 animate-[heartbeat_0.5s_ease-in-out]' 
                : 'text-[rgb(var(--text-muted))] hover:text-fuchsia-400'
            }`}
          >
            <Heart className={`w-5 h-5 transition-all ${isLiked ? 'fill-current drop-shadow-[0_0_8px_rgba(217,70,239,0.6)]' : ''}`} />
          </button>
        </div>

        {/* Player Controls */}
        <div className="flex-1 flex flex-col items-center gap-1 max-w-2xl mx-auto px-6">
          {/* Control Buttons */}
          <div className="flex items-center gap-5">
            <button
              onClick={toggleShuffle}
              className={`p-2 rounded-full transition-all duration-300 hover:scale-125 active:scale-95 ${
                shuffle 
                  ? 'text-fuchsia-500 drop-shadow-[0_0_6px_rgba(217,70,239,0.5)]' 
                  : 'text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text-primary))]'
              }`}
            >
              <Shuffle className="w-4 h-4" />
            </button>
            
            <button
              onClick={previousTrack}
              className="p-2 text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))] 
                       transition-all duration-200 hover:scale-125 active:scale-95"
            >
              <SkipBack className="w-5 h-5 fill-current" />
            </button>
            
            <button
              onClick={togglePlay}
              className="relative w-12 h-12 rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-600 
                       text-white flex items-center justify-center 
                       hover:scale-110 active:scale-95 transition-all duration-300 
                       shadow-lg shadow-fuchsia-500/40 hover:shadow-fuchsia-500/60 btn-glow"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 ml-0.5" />
              )}
              {/* Ripple effect when playing */}
              {isPlaying && (
                <span className="absolute inset-0 rounded-full border-2 border-fuchsia-400/50 animate-ping" />
              )}
            </button>
            
            <button
              onClick={nextTrack}
              className="p-2 text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))] 
                       transition-all duration-200 hover:scale-125 active:scale-95"
            >
              <SkipForward className="w-5 h-5 fill-current" />
            </button>
            
            <button
              onClick={cycleRepeat}
              className={`p-2 rounded-full transition-all duration-300 hover:scale-125 active:scale-95 ${
                repeat !== 'off' 
                  ? 'text-fuchsia-500 drop-shadow-[0_0_6px_rgba(217,70,239,0.5)]' 
                  : 'text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text-primary))]'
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
          <div className="w-full flex items-center gap-2">
            <span className="text-[11px] text-[rgb(var(--text-muted))] w-10 text-right tabular-nums">
              {formatTime(currentTime)}
            </span>
            <div
              className="flex-1 h-1 bg-[rgba(var(--text-muted),0.2)] rounded-full cursor-pointer group relative"
              onClick={handleProgressClick}
            >
              <div
                className="h-full bg-gradient-to-r from-fuchsia-500 to-cyan-500 rounded-full relative"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 
                              bg-white rounded-full opacity-0 group-hover:opacity-100 
                              transition-opacity shadow-md scale-0 group-hover:scale-100" />
              </div>
            </div>
            <span className="text-[11px] text-[rgb(var(--text-muted))] w-10 tabular-nums">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Volume & Extra Controls */}
        <div className="flex items-center gap-2 w-80 justify-end flex-shrink-0">
          {/* Sleep Timer */}
          <div className="relative">
            <button
              onClick={() => setShowSleepTimer(!showSleepTimer)}
              className={`p-2 rounded-lg transition-colors relative ${
                sleepRemaining 
                  ? 'text-fuchsia-400 bg-fuchsia-500/10' 
                  : 'text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text-primary))]'
              }`}
              title="Sleep Timer"
            >
              <Timer className="w-5 h-5" />
              {sleepRemaining && (
                <span className="absolute -top-1 -right-1 text-[9px] bg-fuchsia-500 text-white px-1 rounded-full">
                  {sleepRemaining}m
                </span>
              )}
            </button>
            
            {showSleepTimer && (
              <div className="absolute bottom-full right-0 mb-2 w-48 glass-card py-2 z-50 shadow-2xl">
                <p className="px-3 py-1 text-[10px] font-semibold text-[rgb(var(--text-muted))] uppercase">
                  Sleep Timer
                </p>
                {[0, 15, 30, 45, 60, 90].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => {
                      setSleepTimer(mins);
                      setShowSleepTimer(false);
                    }}
                    className={`w-full px-3 py-2 text-sm text-left hover:bg-[rgba(var(--text-primary),0.05)] 
                              transition-colors ${sleepRemaining === mins ? 'text-fuchsia-400' : 'text-[rgb(var(--text-secondary))]'}`}
                  >
                    {mins === 0 ? 'Off' : `${mins} minutes`}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Queue */}
          <button
            onClick={() => setShowQueue(!showQueue)}
            className={`p-2 rounded-lg transition-colors ${
              showQueue 
                ? 'text-fuchsia-400 bg-fuchsia-500/10' 
                : 'text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text-primary))]'
            }`}
            title="Queue"
          >
            <ListMusic className="w-5 h-5" />
          </button>

          {/* Jam / Listen Together */}
          <button
            onClick={() => setShowJam(!showJam)}
            className={`p-2 rounded-lg transition-colors relative ${
              showJam || sessionCode
                ? 'text-fuchsia-400 bg-fuchsia-500/10' 
                : 'text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text-primary))] hover:bg-[rgba(var(--text-primary),0.05)]'
            }`}
            title="Listen Together"
          >
            <Users className="w-5 h-5" />
            {sessionCode && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            )}
          </button>
          
          {/* Volume */}
          <div className="flex items-center gap-1.5 group">
            <button
              onClick={toggleMute}
              className="p-2 text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text-primary))] transition-colors"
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
              className="w-20 accent-fuchsia-500 h-1"
            />
          </div>
          
          <button className="p-2 text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text-primary))] transition-colors">
            <Maximize2 className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      {/* Queue Panel */}
      <QueuePanel isOpen={showQueue} onClose={() => setShowQueue(false)} />
      
      {/* Jam Panel */}
      <JamPanel isOpen={showJam} onClose={() => setShowJam(false)} />
    </div>
  );
};

export default BottomPlayer;
