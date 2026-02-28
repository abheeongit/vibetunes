import { useEffect, useState } from 'react';
import { Heart, Play, Shuffle, Loader2, Music2 } from 'lucide-react';
import { historyAPI } from '../services/api';
import usePlayerStore from '../stores/playerStore';
import TrackCard from '../components/TrackCard';

const LikedTracks = () => {
  const { playTrack, toggleShuffle, shuffle } = usePlayerStore();
  const [likedTracks, setLikedTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLikedTracks = async () => {
      setIsLoading(true);
      try {
        const response = await historyAPI.getLiked();
        setLikedTracks(response.data.tracks);
      } catch (error) {
        console.error('Failed to fetch liked tracks:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLikedTracks();
  }, []);

  const formattedTracks = likedTracks.map(track => ({
    id: track.track_id,
    name: track.track_name,
    artist_name: track.artist_name,
    album_name: track.album_name,
    thumbnail: track.thumbnail_url,
    audio_url: track.audio_url,
    duration: track.duration
  }));

  const handlePlayAll = () => {
    if (formattedTracks.length > 0) {
      playTrack(formattedTracks[0], formattedTracks, 0);
    }
  };

  const handleShufflePlay = () => {
    if (!shuffle) toggleShuffle();
    handlePlayAll();
  };

  const totalDuration = likedTracks.reduce((acc, t) => acc + (t.duration || 0), 0);
  const hours = Math.floor(totalDuration / 3600);
  const mins = Math.floor((totalDuration % 3600) / 60);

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
      <div className="flex flex-col lg:flex-row gap-8 mb-8">
        {/* Cover Art */}
        <div className="w-64 h-64 flex-shrink-0">
          <div className="w-full h-full rounded-2xl bg-gradient-to-br from-red-500/30 via-pink-500/20 to-dark-800 
                        flex items-center justify-center shadow-2xl shadow-red-500/10">
            <Heart className="w-24 h-24 text-red-400 fill-red-400" />
          </div>
        </div>

        {/* Playlist Info */}
        <div className="flex flex-col justify-end">
          <span className="text-sm font-medium text-pink-400 mb-2">PLAYLIST</span>
          <h1 className="text-4xl lg:text-5xl font-bold font-display text-white mb-4">
            Liked Songs
          </h1>
          <p className="text-dark-400 mb-4">Your favorite tracks, all in one place</p>
          <div className="flex items-center gap-4 text-sm text-dark-400">
            <span>{likedTracks.length} tracks</span>
            <span>•</span>
            <span>
              {hours > 0 ? `${hours} hr ${mins} min` : `${mins} min`}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      {likedTracks.length > 0 && (
        <div className="flex items-center gap-4 mb-8">
          <button onClick={handlePlayAll} className="play-button">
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
        </div>
      )}

      {/* Tracks */}
      {likedTracks.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {formattedTracks.map((track, index) => (
            <TrackCard
              key={track.id}
              track={track}
              tracks={formattedTracks}
              index={index}
            />
          ))}
        </div>
      ) : (
        <div className="glass-card p-12 text-center">
          <Heart className="w-16 h-16 text-dark-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No liked songs yet</h3>
          <p className="text-dark-400">Start liking songs to see them here</p>
        </div>
      )}
    </div>
  );
};

export default LikedTracks;
