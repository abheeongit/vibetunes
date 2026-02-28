import { X, GripVertical, Play, Trash2, Clock, ListMusic } from 'lucide-react';
import usePlayerStore from '../stores/playerStore';
import { useState } from 'react';

const QueuePanel = ({ isOpen, onClose }) => {
  const { 
    queue, 
    queueIndex, 
    currentTrack, 
    isPlaying,
    playFromQueue, 
    removeFromQueue,
    moveInQueue,
    clearQueue
  } = usePlayerStore();
  
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const upcomingTracks = queue.slice(queueIndex + 1);
  const historyTracks = queue.slice(0, queueIndex);

  const handleDragStart = (e, index) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDrop = (e, toIndex) => {
    e.preventDefault();
    if (dragIndex !== null && dragIndex !== toIndex) {
      moveInQueue(dragIndex, toIndex);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/40 z-[90]"
        onClick={onClose}
      />
      
      {/* Panel */}
      <div className="fixed right-0 top-0 bottom-[90px] w-[380px] glass-deep z-[95] 
                    flex flex-col animate-slide-in border-l border-[var(--glass-border)]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--glass-border)]">
          <div className="flex items-center gap-3">
            <ListMusic className="w-5 h-5 text-fuchsia-400" />
            <h2 className="text-lg font-bold text-[rgb(var(--text-primary))]">Queue</h2>
            <span className="px-2 py-0.5 text-[10px] bg-[rgba(var(--text-primary),0.1)] rounded-full">
              {queue.length} tracks
            </span>
          </div>
          <div className="flex items-center gap-2">
            {queue.length > 1 && (
              <button
                onClick={clearQueue}
                className="text-xs text-[rgb(var(--text-muted))] hover:text-red-400 transition-colors"
              >
                Clear all
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-[rgba(var(--text-primary),0.08)] transition-colors"
            >
              <X className="w-5 h-5 text-[rgb(var(--text-muted))]" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Now Playing */}
          {currentTrack && (
            <div className="px-5 py-4 border-b border-[var(--glass-border)]">
              <p className="text-[10px] font-semibold text-fuchsia-400 uppercase tracking-widest mb-3">
                Now Playing
              </p>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[rgba(var(--accent-primary),0.1)]">
                <div className="relative">
                  <img
                    src={currentTrack.thumbnail || '/placeholder-album.jpg'}
                    alt={currentTrack.name}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  {isPlaying && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-lg">
                      <div className="flex gap-0.5 h-4 items-end">
                        {[1, 2, 3].map((i) => (
                          <div
                            key={i}
                            className="w-0.5 bg-fuchsia-400 rounded-full music-bar"
                            style={{ height: `${6 + i * 3}px`, animationDelay: `${i * 0.1}s` }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm text-fuchsia-400 truncate">{currentTrack.name}</h4>
                  <p className="text-xs text-[rgb(var(--text-muted))] truncate">{currentTrack.artist_name}</p>
                </div>
                <span className="text-xs text-[rgb(var(--text-muted))]">
                  {formatDuration(currentTrack.duration)}
                </span>
              </div>
            </div>
          )}

          {/* Up Next */}
          {upcomingTracks.length > 0 && (
            <div className="px-5 py-4">
              <p className="text-[10px] font-semibold text-[rgb(var(--text-muted))] uppercase tracking-widest mb-3">
                Up Next ({upcomingTracks.length})
              </p>
              <div className="space-y-1">
                {upcomingTracks.map((track, i) => {
                  const actualIndex = queueIndex + 1 + i;
                  return (
                    <div
                      key={`${track.id}-${actualIndex}`}
                      className={`group flex items-center gap-3 p-2 rounded-lg transition-all cursor-pointer
                                ${dragOverIndex === actualIndex ? 'bg-fuchsia-500/20 border border-fuchsia-500/50' : 'hover:bg-[rgba(var(--text-primary),0.05)]'}
                                ${dragIndex === actualIndex ? 'opacity-50' : ''}`}
                      draggable
                      onDragStart={(e) => handleDragStart(e, actualIndex)}
                      onDragOver={(e) => handleDragOver(e, actualIndex)}
                      onDrop={(e) => handleDrop(e, actualIndex)}
                      onDragEnd={handleDragEnd}
                      onClick={() => playFromQueue(actualIndex)}
                    >
                      <div className="cursor-grab opacity-0 group-hover:opacity-100 transition-opacity">
                        <GripVertical className="w-4 h-4 text-[rgb(var(--text-muted))]" />
                      </div>
                      <img
                        src={track.thumbnail || '/placeholder-album.jpg'}
                        alt={track.name}
                        className="w-10 h-10 rounded object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-[rgb(var(--text-primary))] truncate group-hover:text-fuchsia-400 transition-colors">
                          {track.name}
                        </h4>
                        <p className="text-xs text-[rgb(var(--text-muted))] truncate">{track.artist_name}</p>
                      </div>
                      <span className="text-xs text-[rgb(var(--text-muted))]">
                        {formatDuration(track.duration)}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromQueue(actualIndex);
                        }}
                        className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 
                                 hover:bg-red-500/20 text-[rgb(var(--text-muted))] hover:text-red-400 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* History */}
          {historyTracks.length > 0 && (
            <div className="px-5 py-4 border-t border-[var(--glass-border)]">
              <p className="text-[10px] font-semibold text-[rgb(var(--text-muted))] uppercase tracking-widest mb-3">
                <Clock className="w-3 h-3 inline mr-1" />
                Previously Played ({historyTracks.length})
              </p>
              <div className="space-y-1">
                {historyTracks.map((track, i) => (
                  <div
                    key={`history-${track.id}-${i}`}
                    className="group flex items-center gap-3 p-2 rounded-lg hover:bg-[rgba(var(--text-primary),0.05)] 
                             transition-colors cursor-pointer opacity-60 hover:opacity-100"
                    onClick={() => playFromQueue(i)}
                  >
                    <img
                      src={track.thumbnail || '/placeholder-album.jpg'}
                      alt={track.name}
                      className="w-10 h-10 rounded object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-[rgb(var(--text-primary))] truncate">
                        {track.name}
                      </h4>
                      <p className="text-xs text-[rgb(var(--text-muted))] truncate">{track.artist_name}</p>
                    </div>
                    <Play className="w-4 h-4 text-[rgb(var(--text-muted))] opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {queue.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full py-12 text-center">
              <ListMusic className="w-12 h-12 text-[rgb(var(--text-muted))] mb-3 opacity-50" />
              <p className="text-[rgb(var(--text-muted))]">Your queue is empty</p>
              <p className="text-sm text-[rgb(var(--text-muted))] opacity-70">
                Play some music to see it here
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default QueuePanel;
