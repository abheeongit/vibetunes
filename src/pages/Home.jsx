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
        <Loader2 className="w-8 h-8 animate-spin text-fuchsia-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl glass-deep p-6 lg:p-8 morph-bg">
        <div className="absolute top-0 right-0 w-80 h-80 bg-fuchsia-500/15 rounded-full blur-3xl float-slow" />
        <div className="absolute bottom-0 left-0 w-56 h-56 bg-cyan-500/15 rounded-full blur-3xl float-medium" />
        <div className="absolute top-1/2 left-1/2 w-40 h-40 bg-purple-500/10 rounded-full blur-2xl float-fast" />
        
        <div className="relative z-10">
          <p className="text-fuchsia-400 font-medium text-sm mb-1 animate-slide-in">{getGreeting()}</p>
          <h1 className="text-3xl lg:text-4xl font-bold text-[rgb(var(--text-primary))] mb-3 text-reveal">
            <span style={{ animationDelay: '0.1s' }}>{user?.username || 'Music Lover'}</span>
          </h1>
          <p className="text-[rgb(var(--text-secondary))] mb-5 max-w-lg animate-fade-in" style={{ animationDelay: '0.2s' }}>
            Discover new music, create playlists, and enjoy real-time streaming with VibeTunes.
          </p>
          <div className="flex gap-3 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <button
              onClick={() => handlePlayAll(trending)}
              className="btn-primary flex items-center gap-2 text-sm btn-glow hover:scale-105 active:scale-95 transition-transform"
            >
              <Play className="w-4 h-4" />
              Play Trending
            </button>
            <Link to="/app/mood" className="btn-secondary flex items-center gap-2 text-sm hover:scale-105 active:scale-95 transition-transform">
              <Sparkles className="w-4 h-4" />
              Mood Playlist
            </Link>
          </div>
        </div>
      </div>

      {/* Recently Played */}
      {recentlyPlayed.length > 0 && (
        <section className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-cyan-400 animate-pulse" />
              <h2 className="text-xl font-bold text-[rgb(var(--text-primary))]">Recently Played</h2>
            </div>
            <Link to="/app/history" className="text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text-primary))] flex items-center gap-1 text-sm">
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
      <section className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-fuchsia-400" />
            <h2 className="text-xl font-bold text-[rgb(var(--text-primary))]">Trending Now</h2>
            <span className="px-2 py-0.5 text-[10px] font-bold bg-gradient-to-r from-fuchsia-500 to-purple-500 
                           text-white rounded-full animate-pulse">HOT</span>
          </div>
          <Link to="/app/explore" className="text-[rgb(var(--text-muted))] hover:text-fuchsia-400 
                                             flex items-center gap-1 text-sm transition-colors group">
            View all <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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
      <section className="animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-[rgb(var(--text-primary))]">Browse Genres</h2>
          <Link to="/app/explore" className="text-[rgb(var(--text-muted))] hover:text-fuchsia-400 
                                             flex items-center gap-1 text-sm transition-colors group">
            View all <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {genres.map((genre, index) => (
            <Link
              key={genre.id}
              to={`/app/explore?genre=${genre.id}`}
              className="glass-card p-4 transition-all duration-300 card-shine stagger-item
                       group cursor-pointer hover:scale-105 hover:-translate-y-1"
              style={{ 
                background: `linear-gradient(135deg, ${genre.color}20, transparent)`,
                borderColor: `${genre.color}30`,
                animationDelay: `${index * 0.05}s`
              }}
            >
              <h3 className="text-base font-semibold text-[rgb(var(--text-primary))] 
                           group-hover:text-fuchsia-400 transition-colors">
                {genre.name}
              </h3>
              <div className="w-8 h-1 rounded-full mt-2 transition-all duration-300 
                            group-hover:w-full opacity-60 group-hover:opacity-100"
                   style={{ background: genre.color }} />
            </Link>
          ))}
        </div>
      </section>

      {/* New Releases */}
      <section className="animate-fade-in" style={{ animationDelay: '0.4s' }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400 animate-spin-slow" />
            <h2 className="text-xl font-bold text-[rgb(var(--text-primary))]">New Releases</h2>
            <span className="px-2 py-0.5 text-[10px] font-bold bg-gradient-to-r from-emerald-500 to-teal-500 
                           text-white rounded-full">NEW</span>
          </div>
          <button
            onClick={() => handlePlayAll(newReleases)}
            className="text-[rgb(var(--text-muted))] hover:text-emerald-400 
                     flex items-center gap-1 text-sm transition-colors group"
          >
            <Play className="w-4 h-4 group-hover:scale-110 transition-transform" />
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
