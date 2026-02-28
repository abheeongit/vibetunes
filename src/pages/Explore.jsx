import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, Loader2, Play } from 'lucide-react';
import { musicAPI } from '../services/api';
import usePlayerStore from '../stores/playerStore';
import TrackCard from '../components/TrackCard';

const Explore = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedGenre = searchParams.get('genre') || '';
  
  const { playTrack } = usePlayerStore();
  const [genres, setGenres] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const response = await musicAPI.getGenres();
        setGenres(response.data.genres);
      } catch (error) {
        console.error('Failed to fetch genres:', error);
      }
    };
    fetchGenres();
  }, []);

  useEffect(() => {
    const fetchTracks = async () => {
      setIsLoading(true);
      try {
        const response = selectedGenre
          ? await musicAPI.getByGenre(selectedGenre, 30)
          : await musicAPI.getTrending(30);
        setTracks(response.data.tracks);
      } catch (error) {
        console.error('Failed to fetch tracks:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTracks();
  }, [selectedGenre]);

  const handleGenreClick = (genreId) => {
    if (genreId === selectedGenre) {
      setSearchParams({});
    } else {
      setSearchParams({ genre: genreId });
    }
  };

  const handlePlayAll = () => {
    if (tracks.length > 0) {
      playTrack(tracks[0], tracks, 0);
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="page-title flex items-center gap-3">
            <Compass className="w-10 h-10" />
            Explore
          </h1>
          <p className="text-dark-400 mt-2">Discover new music by genre</p>
        </div>
        
        {tracks.length > 0 && (
          <button onClick={handlePlayAll} className="btn-primary flex items-center gap-2">
            <Play className="w-5 h-5" />
            Play All
          </button>
        )}
      </div>

      {/* Genre Pills */}
      <div className="flex flex-wrap gap-3 mb-8">
        <button
          onClick={() => setSearchParams({})}
          className={`px-5 py-2.5 rounded-full font-medium transition-all duration-300 ${
            !selectedGenre
              ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-lg shadow-accent-500/25'
              : 'glass-button text-dark-300 hover:text-white'
          }`}
        >
          All
        </button>
        {genres.map((genre) => (
          <button
            key={genre.id}
            onClick={() => handleGenreClick(genre.id)}
            className={`px-5 py-2.5 rounded-full font-medium transition-all duration-300 ${
              selectedGenre === genre.id
                ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-lg shadow-accent-500/25'
                : 'glass-button text-dark-300 hover:text-white'
            }`}
          >
            {genre.name}
          </button>
        ))}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-accent-500" />
        </div>
      )}

      {/* Track Grid */}
      {!isLoading && (
        <div>
          <h2 className="section-title">
            {selectedGenre 
              ? `${genres.find(g => g.id === selectedGenre)?.name || selectedGenre} Tracks`
              : 'Trending Tracks'
            }
          </h2>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {tracks.map((track, index) => (
              <TrackCard
                key={track.id}
                track={track}
                tracks={tracks}
                index={index}
              />
            ))}
          </div>

          {tracks.length === 0 && (
            <div className="glass-card p-12 text-center">
              <Compass className="w-16 h-16 text-dark-500 mx-auto mb-4" />
              <p className="text-dark-400 text-lg">No tracks found for this genre</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Explore;
