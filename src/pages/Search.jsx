import { useState, useEffect, useCallback } from 'react';
import { Search as SearchIcon, X, Loader2 } from 'lucide-react';
import { musicAPI } from '../services/api';
import TrackCard from '../components/TrackCard';

const Search = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [trending, setTrending] = useState([]);

  // Fetch trending on mount
  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const response = await musicAPI.getTrending(12);
        setTrending(response.data.tracks);
      } catch (error) {
        console.error('Failed to fetch trending:', error);
      }
    };
    fetchTrending();
  }, []);

  // Debounced search
  const searchTracks = useCallback(async (searchQuery) => {
    if (!searchQuery.trim()) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    setIsLoading(true);
    setHasSearched(true);

    try {
      const response = await musicAPI.search(searchQuery, 30);
      setResults(response.data.tracks);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      searchTracks(query);
    }, 400);

    return () => clearTimeout(timer);
  }, [query, searchTracks]);

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setHasSearched(false);
  };

  return (
    <div className="animate-fade-in">
      {/* Search Header */}
      <div className="mb-8">
        <h1 className="page-title mb-6">Search</h1>
        
        <div className="relative max-w-2xl">
          <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for songs, artists, or albums..."
            className="w-full pl-14 pr-12 py-4 bg-dark-800/50 border border-white/10 rounded-2xl
                     text-lg focus:border-accent-500/50 focus:ring-2 focus:ring-accent-500/20 
                     transition-all duration-300 outline-none placeholder:text-dark-400"
            autoFocus
          />
          {query && (
            <button
              onClick={handleClear}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full 
                       hover:bg-white/10 text-dark-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-accent-500" />
        </div>
      )}

      {/* Search Results */}
      {!isLoading && hasSearched && (
        <div>
          <h2 className="section-title">
            {results.length > 0 
              ? `Found ${results.length} results for "${query}"`
              : `No results found for "${query}"`
            }
          </h2>
          
          {results.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {results.map((track, index) => (
                <TrackCard
                  key={track.id}
                  track={track}
                  tracks={results}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <div className="glass-card p-12 text-center">
              <SearchIcon className="w-16 h-16 text-dark-500 mx-auto mb-4" />
              <p className="text-dark-400 text-lg mb-2">No tracks found</p>
              <p className="text-dark-500">Try different keywords or check your spelling</p>
            </div>
          )}
        </div>
      )}

      {/* Default View (Trending) */}
      {!isLoading && !hasSearched && (
        <div>
          <h2 className="section-title">Popular Right Now</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {trending.map((track, index) => (
              <TrackCard
                key={track.id}
                track={track}
                tracks={trending}
                index={index}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Search;
