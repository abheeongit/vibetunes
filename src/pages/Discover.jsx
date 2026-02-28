import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Radio, RefreshCw, Play, Loader2, Disc3 } from 'lucide-react';
import { recommendationsAPI } from '../services/api';
import usePlayerStore from '../stores/playerStore';
import TrackCard from '../components/TrackCard';
import { SectionSkeleton, MusicPlayingBars } from '../components/LoadingElements';

const Discover = () => {
  const { playTrack, currentTrack, isPlaying } = usePlayerStore();
  const [recommendations, setRecommendations] = useState([]);
  const [discoverWeekly, setDiscoverWeekly] = useState(null);
  const [basedOn, setBasedOn] = useState({ genres: [], artists: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [recsRes, discoverRes] = await Promise.all([
        recommendationsAPI.getRecommendations(16),
        recommendationsAPI.getDiscoverWeekly(20)
      ]);

      setRecommendations(recsRes.data.tracks || []);
      setBasedOn(recsRes.data.based_on || { genres: [], artists: [] });
      setDiscoverWeekly(discoverRes.data);
    } catch (error) {
      console.error('Failed to fetch recommendations:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchData();
  };

  const handlePlayAll = (tracks) => {
    if (tracks.length > 0) {
      playTrack(tracks[0], tracks, 0);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-10 animate-fade-in">
        <div className="h-10 w-64 bg-dark-800 rounded animate-pulse" />
        <SectionSkeleton count={4} />
        <SectionSkeleton count={4} />
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold font-display gradient-text mb-2">
            For You
          </h1>
          <p className="text-dark-400">
            {basedOn.genres.length > 0 
              ? `Based on your love for ${basedOn.genres.slice(0, 2).join(', ')} and more`
              : 'Personalized recommendations just for you'}
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Discover Weekly Card */}
      {discoverWeekly && discoverWeekly.tracks?.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600/30 via-purple-600/20 to-dark-900 p-8">
            <div className="absolute top-0 right-0 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl" />
            
            <div className="relative z-10 flex items-center gap-8">
              <div className="flex-shrink-0">
                <div className="relative w-48 h-48">
                  <div className="absolute inset-0 bg-gradient-to-br from-violet-500/20 to-purple-500/20 rounded-2xl" />
                  <div className="grid grid-cols-2 gap-1 p-2">
                    {discoverWeekly.tracks.slice(0, 4).map((track, i) => (
                      <img
                        key={i}
                        src={track.thumbnail || '/placeholder-album.jpg'}
                        alt=""
                        className="w-full aspect-square object-cover rounded-lg"
                      />
                    ))}
                  </div>
                  <div className="absolute -bottom-3 -right-3 w-14 h-14 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center shadow-xl shadow-violet-500/40 animate-pulse-glow">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
              
              <div className="flex-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 text-sm mb-4">
                  <Disc3 className="w-4 h-4" />
                  Generated for you
                </div>
                <h2 className="text-3xl font-bold font-display text-white mb-2">
                  {discoverWeekly.playlist_name}
                </h2>
                <p className="text-dark-300 mb-6">
                  {discoverWeekly.description} • {discoverWeekly.tracks.length} tracks
                </p>
                <button
                  onClick={() => handlePlayAll(discoverWeekly.tracks)}
                  className="btn-primary flex items-center gap-2"
                >
                  <Play className="w-5 h-5" />
                  Play All
                </button>
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {/* Recommended For You */}
      {recommendations.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent-500/20 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-accent-400" />
              </div>
              <h2 className="text-2xl font-bold">Recommended For You</h2>
            </div>
            <button
              onClick={() => handlePlayAll(recommendations)}
              className="text-dark-400 hover:text-white flex items-center gap-1 text-sm"
            >
              <Play className="w-4 h-4" />
              Play all
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {recommendations.slice(0, 8).map((track, index) => (
              <TrackCard
                key={track.id}
                track={track}
                tracks={recommendations}
                index={index}
              />
            ))}
          </div>
        </motion.section>
      )}

      {/* More Recommendations */}
      {recommendations.length > 8 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center">
              <Radio className="w-5 h-5 text-primary-400" />
            </div>
            <h2 className="text-2xl font-bold">Keep Exploring</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {recommendations.slice(8).map((track, index) => (
              <TrackCard
                key={track.id}
                track={track}
                tracks={recommendations}
                index={index + 8}
              />
            ))}
          </div>
        </motion.section>
      )}

      {/* Favorite Genres */}
      {basedOn.genres.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-lg font-semibold mb-4 text-dark-300">Your Top Genres</h3>
          <div className="flex flex-wrap gap-2">
            {basedOn.genres.map((genre) => (
              <span
                key={genre}
                className="px-4 py-2 rounded-full bg-gradient-to-r from-primary-500/20 to-accent-500/20 
                         border border-white/5 text-sm capitalize"
              >
                {genre}
              </span>
            ))}
          </div>
        </motion.section>
      )}
    </div>
  );
};

export default Discover;
