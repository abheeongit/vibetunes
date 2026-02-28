import { useEffect, useState } from 'react';
import { BarChart3, Clock, Music2, Heart, Play, TrendingUp, Loader2, User, Mic2 } from 'lucide-react';
import { analyticsAPI } from '../services/api';
import usePlayerStore from '../stores/playerStore';

const Analytics = () => {
  const { playTrack } = usePlayerStore();
  const [overview, setOverview] = useState(null);
  const [topTracks, setTopTracks] = useState([]);
  const [topArtists, setTopArtists] = useState([]);
  const [topGenres, setTopGenres] = useState([]);
  const [activity, setActivity] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsLoading(true);
      try {
        const [overviewRes, tracksRes, artistsRes, genresRes, activityRes] = await Promise.all([
          analyticsAPI.getOverview(),
          analyticsAPI.getTopTracks(10),
          analyticsAPI.getTopArtists(10),
          analyticsAPI.getTopGenres(8),
          analyticsAPI.getActivity(14)
        ]);

        setOverview(overviewRes.data);
        setTopTracks(tracksRes.data.tracks);
        setTopArtists(artistsRes.data.artists);
        setTopGenres(genresRes.data.genres);
        setActivity(activityRes.data.activity);
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const formatDuration = (seconds) => {
    if (!seconds) return '0 min';
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  };

  const formatListeningTime = (seconds) => {
    if (!seconds) return '0 minutes';
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours} hours, ${mins} minutes`;
    return `${mins} minutes`;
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
    
    const allTracks = topTracks.map(t => ({
      id: t.track_id,
      name: t.track_name,
      artist_name: t.artist_name,
      album_name: t.album_name,
      thumbnail: t.thumbnail_url,
      audio_url: t.audio_url,
      duration: t.duration
    }));

    playTrack(formattedTrack, allTracks, index);
  };

  // Calculate max for chart scaling
  const maxActivity = Math.max(...activity.map(a => a.tracks_played || 0), 1);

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
      <div className="mb-8">
        <h1 className="page-title flex items-center gap-3 mb-2">
          <BarChart3 className="w-10 h-10" />
          Your Analytics
        </h1>
        <p className="text-dark-400">Track your listening habits and discover insights</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="stat-card">
          <div className="w-12 h-12 rounded-xl bg-accent-500/20 flex items-center justify-center mb-3">
            <Clock className="w-6 h-6 text-accent-400" />
          </div>
          <h3 className="text-2xl font-bold text-white">
            {formatDuration(overview?.total_listening_time || 0)}
          </h3>
          <p className="text-dark-400">Total Listening Time</p>
        </div>

        <div className="stat-card">
          <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center mb-3">
            <Play className="w-6 h-6 text-primary-400" />
          </div>
          <h3 className="text-2xl font-bold text-white">
            {overview?.tracks_played || 0}
          </h3>
          <p className="text-dark-400">Tracks Played</p>
        </div>

        <div className="stat-card">
          <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center mb-3">
            <Music2 className="w-6 h-6 text-green-400" />
          </div>
          <h3 className="text-2xl font-bold text-white">
            {overview?.playlist_count || 0}
          </h3>
          <p className="text-dark-400">Playlists Created</p>
        </div>

        <div className="stat-card">
          <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center mb-3">
            <Heart className="w-6 h-6 text-red-400" />
          </div>
          <h3 className="text-2xl font-bold text-white">
            {overview?.liked_tracks_count || 0}
          </h3>
          <p className="text-dark-400">Liked Tracks</p>
        </div>
      </div>

      {/* Activity Chart */}
      {activity.length > 0 && (
        <div className="glass-card p-6 mb-8">
          <h2 className="section-title flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-accent-400" />
            Listening Activity (Last 14 Days)
          </h2>
          
          <div className="h-48 flex items-end gap-2 mt-6">
            {activity.slice().reverse().map((day, index) => {
              const height = (day.tracks_played / maxActivity) * 100;
              const date = new Date(day.date);
              const dayLabel = date.toLocaleDateString('en-US', { weekday: 'short' });
              
              return (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className="w-full bg-gradient-to-t from-primary-500 to-accent-500 rounded-t-lg 
                             transition-all duration-300 hover:from-primary-400 hover:to-accent-400 min-h-[4px]"
                    style={{ height: `${Math.max(height, 2)}%` }}
                    title={`${day.tracks_played} tracks`}
                  />
                  <span className="text-xs text-dark-500">{dayLabel}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Top Tracks */}
        <div className="glass-card p-6">
          <h2 className="section-title flex items-center gap-3">
            <Music2 className="w-6 h-6 text-primary-400" />
            Top Tracks
          </h2>
          
          {topTracks.length > 0 ? (
            <div className="space-y-3">
              {topTracks.slice(0, 5).map((track, index) => (
                <div
                  key={track.track_id}
                  onClick={() => handlePlayTrack(track, index)}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 
                           cursor-pointer group transition-colors"
                >
                  <span className="w-6 text-center text-dark-500 font-medium">{index + 1}</span>
                  <img
                    src={track.thumbnail_url || '/placeholder-album.jpg'}
                    alt={track.track_name}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-white truncate group-hover:text-accent-400">
                      {track.track_name}
                    </h4>
                    <p className="text-sm text-dark-400 truncate">{track.artist_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-accent-400">{track.play_count} plays</p>
                    <p className="text-xs text-dark-500">{formatDuration(track.total_time)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-dark-400 text-center py-8">No tracks played yet</p>
          )}
        </div>

        {/* Top Artists */}
        <div className="glass-card p-6">
          <h2 className="section-title flex items-center gap-3">
            <Mic2 className="w-6 h-6 text-green-400" />
            Top Artists
          </h2>
          
          {topArtists.length > 0 ? (
            <div className="space-y-3">
              {topArtists.slice(0, 5).map((artist, index) => (
                <div
                  key={artist.artist_name}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors"
                >
                  <span className="w-6 text-center text-dark-500 font-medium">{index + 1}</span>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent-500/30 to-primary-500/30 
                                flex items-center justify-center">
                    <User className="w-6 h-6 text-dark-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-white truncate">{artist.artist_name}</h4>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-green-400">{artist.play_count} plays</p>
                    <p className="text-xs text-dark-500">{formatDuration(artist.total_time)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-dark-400 text-center py-8">No artists yet</p>
          )}
        </div>
      </div>

      {/* Top Genres */}
      {topGenres.length > 0 && (
        <div className="glass-card p-6 mt-8">
          <h2 className="section-title">Top Genres</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {topGenres.map((genre, index) => {
              const maxPlays = Math.max(...topGenres.map(g => g.play_count));
              const percentage = (genre.play_count / maxPlays) * 100;
              
              return (
                <div key={genre.genre} className="relative">
                  <div className="glass-card p-4">
                    <h4 className="font-medium text-white mb-2 capitalize">{genre.genre}</h4>
                    <div className="h-2 bg-dark-700 rounded-full overflow-hidden mb-2">
                      <div
                        className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <p className="text-sm text-dark-400">{genre.play_count} plays</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
