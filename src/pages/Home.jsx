import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, TrendingUp, Clock, Sparkles, ChevronRight, Loader2 } from 'lucide-react';
import { musicAPI, historyAPI } from '../services/api';
import useAuthStore from '../stores/authStore';
import usePlayerStore from '../stores/playerStore';
import TrackCard from '../components/TrackCard';

const Home = () => {
  const { user } = useAuthStore();
  const { playTrack } = usePlayerStore();
  const [trending, setTrending] = useState([]);
  const [newReleases, setNewReleases] = useState([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [genres, setGenres] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [trendingRes, newReleasesRes, genresRes, recentRes] = await Promise.all([
          musicAPI.getTrending(8),
          musicAPI.getNewReleases(8),
          musicAPI.getGenres(),
          historyAPI.getRecent(8).catch(() => ({ data: { tracks: [] } }))
        ]);

        setTrending(trendingRes.data.tracks);
        setNewReleases(newReleasesRes.data.tracks);
        setGenres(genresRes.data.genres.slice(0, 8));
        setRecentlyPlayed(recentRes.data.tracks || []);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const handlePlayAll = (tracks) => {
    if (tracks.length > 0) {
      playTrack(tracks[0], tracks, 0);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-accent-500" />
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-accent-600/30 via-primary-600/20 to-dark-900 p-8 lg:p-12">
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary-500/20 rounded-full blur-3xl" />
        
        <div className="relative z-10">
          <p className="text-accent-400 font-medium mb-2">{getGreeting()}</p>
          <h1 className="text-4xl lg:text-5xl font-bold font-display text-white mb-4">
            {user?.username || 'Music Lover'}
          </h1>
          <p className="text-dark-300 text-lg mb-6 max-w-xl">
            Discover new music, create playlists, and enjoy real-time streaming with VibeTunes.
          </p>
          <div className="flex gap-4">
            <button
              onClick={() => handlePlayAll(trending)}
              className="btn-primary flex items-center gap-2"
            >
              <Play className="w-5 h-5" />
              Play Trending
            </button>
            <Link to="/app/mood" className="btn-secondary flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Mood Playlist
            </Link>
          </div>
        </div>
      </div>

      {/* Recently Played */}
      {recentlyPlayed.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary-400" />
              </div>
              <h2 className="text-2xl font-bold">Recently Played</h2>
            </div>
            <Link to="/app/history" className="text-dark-400 hover:text-white flex items-center gap-1 text-sm">
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {recentlyPlayed.slice(0, 4).map((track, index) => (
              <TrackCard
                key={`${track.track_id}-${index}`}
                track={{
                  id: track.track_id,
                  name: track.track_name,
                  artist_name: track.artist_name,
                  album_name: track.album_name,
                  thumbnail: track.thumbnail_url,
                  audio_url: track.audio_url,
                  duration: track.duration
                }}
                tracks={recentlyPlayed.map(t => ({
                  id: t.track_id,
                  name: t.track_name,
                  artist_name: t.artist_name,
                  album_name: t.album_name,
                  thumbnail: t.thumbnail_url,
                  audio_url: t.audio_url,
                  duration: t.duration
                }))}
                index={index}
              />
            ))}
          </div>
        </section>
      )}

      {/* Trending Now */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-500/20 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-accent-400" />
            </div>
            <h2 className="text-2xl font-bold">Trending Now</h2>
          </div>
          <Link to="/app/explore" className="text-dark-400 hover:text-white flex items-center gap-1 text-sm">
            View all <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {trending.map((track, index) => (
            <TrackCard
              key={track.id}
              track={track}
              tracks={trending}
              index={index}
            />
          ))}
        </div>
      </section>

      {/* Browse Genres */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Browse Genres</h2>
          <Link to="/app/explore" className="text-dark-400 hover:text-white flex items-center gap-1 text-sm">
            View all <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {genres.map((genre) => (
            <Link
              key={genre.id}
              to={`/app/explore?genre=${genre.id}`}
              className="glass-card p-6 hover:bg-dark-800/60 transition-all duration-300 
                       group cursor-pointer hover:scale-[1.02]"
              style={{ 
                background: `linear-gradient(135deg, ${genre.color}20, transparent)`,
                borderColor: `${genre.color}30`
              }}
            >
              <h3 className="text-lg font-semibold text-white group-hover:text-accent-400 transition-colors">
                {genre.name}
              </h3>
            </Link>
          ))}
        </div>
      </section>

      {/* New Releases */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-green-400" />
            </div>
            <h2 className="text-2xl font-bold">New Releases</h2>
          </div>
          <button
            onClick={() => handlePlayAll(newReleases)}
            className="text-dark-400 hover:text-white flex items-center gap-1 text-sm"
          >
            <Play className="w-4 h-4" />
            Play all
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {newReleases.map((track, index) => (
            <TrackCard
              key={track.id}
              track={track}
              tracks={newReleases}
              index={index}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
