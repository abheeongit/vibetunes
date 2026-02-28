import { useState, useEffect } from 'react';
import { Sparkles, Play, Loader2, Music2, Save } from 'lucide-react';
import { moodAPI } from '../services/api';
import usePlayerStore from '../stores/playerStore';
import usePlaylistStore from '../stores/playlistStore';
import TrackCard from '../components/TrackCard';
import toast from 'react-hot-toast';

const MoodPlaylist = () => {
  const { playTrack } = usePlayerStore();
  const { createPlaylist, addTrackToPlaylist } = usePlaylistStore();
  
  const [moods, setMoods] = useState([]);
  const [selectedMood, setSelectedMood] = useState('');
  const [customMood, setCustomMood] = useState('');
  const [generatedTracks, setGeneratedTracks] = useState([]);
  const [detectedMood, setDetectedMood] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchMoods = async () => {
      try {
        const response = await moodAPI.getMoods();
        setMoods(response.data.moods);
      } catch (error) {
        console.error('Failed to fetch moods:', error);
      }
    };
    fetchMoods();
  }, []);

  const handleGeneratePlaylist = async () => {
    const moodText = customMood.trim() || selectedMood;
    if (!moodText) {
      toast.error('Please enter or select a mood');
      return;
    }

    setIsLoading(true);
    try {
      const response = await moodAPI.generatePlaylist(moodText, 25);
      setGeneratedTracks(response.data.tracks);
      setDetectedMood(response.data.detected_mood);
      toast.success(`Generated ${selectedMood || customMood} playlist!`);
    } catch (error) {
      console.error('Generate error:', error);
      toast.error('Failed to generate playlist');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlayAll = () => {
    if (generatedTracks.length > 0) {
      playTrack(generatedTracks[0], generatedTracks, 0);
    }
  };

  const handleSaveAsPlaylist = async () => {
    if (generatedTracks.length === 0) return;

    setIsSaving(true);
    try {
      const playlistName = `${detectedMood || customMood || selectedMood} Vibes`;
      const result = await createPlaylist(playlistName, `Auto-generated ${detectedMood} mood playlist`);
      
      if (result.success) {
        // Add tracks to playlist
        for (const track of generatedTracks.slice(0, 20)) {
          await addTrackToPlaylist(result.playlist.id, track);
        }
        toast.success('Playlist saved!');
      }
    } catch (error) {
      toast.error('Failed to save playlist');
    } finally {
      setIsSaving(false);
    }
  };

  const moodCategories = {
    'Happy & Upbeat': ['happy', 'excited', 'energetic', 'joyful', 'uplifting'],
    'Calm & Relaxed': ['calm', 'relaxed', 'peaceful', 'sleepy', 'meditative'],
    'Focused & Productive': ['focused', 'productive', 'studying', 'working'],
    'Emotional': ['sad', 'melancholy', 'nostalgic', 'romantic', 'loving'],
    'Intense & Active': ['angry', 'intense', 'powerful', 'workout', 'running'],
    'Party & Social': ['party', 'dancing', 'celebration', 'chill', 'lounge']
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="page-title flex items-center gap-3 mb-2">
          <Sparkles className="w-10 h-10" />
          Mood Playlist
        </h1>
        <p className="text-dark-400">Generate playlists based on your current mood</p>
      </div>

      {/* Mood Input Section */}
      <div className="glass-card p-8 mb-8 gradient-border">
        <h2 className="text-xl font-semibold mb-6">How are you feeling?</h2>
        
        {/* Custom Input */}
        <div className="flex gap-4 mb-8">
          <input
            type="text"
            value={customMood}
            onChange={(e) => {
              setCustomMood(e.target.value);
              setSelectedMood('');
            }}
            placeholder="Describe your mood... (e.g., 'feeling energetic and ready to work out')"
            className="input-field flex-1"
          />
          <button
            onClick={handleGeneratePlaylist}
            disabled={isLoading || (!customMood && !selectedMood)}
            className="btn-primary flex items-center gap-2 disabled:opacity-50 whitespace-nowrap"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate
              </>
            )}
          </button>
        </div>

        {/* Quick Mood Selection */}
        <div className="space-y-6">
          {Object.entries(moodCategories).map(([category, categoryMoods]) => (
            <div key={category}>
              <h3 className="text-sm font-medium text-dark-400 mb-3">{category}</h3>
              <div className="flex flex-wrap gap-2">
                {categoryMoods.map((mood) => (
                  <button
                    key={mood}
                    onClick={() => {
                      setSelectedMood(mood);
                      setCustomMood('');
                    }}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                      selectedMood === mood
                        ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-lg shadow-accent-500/25'
                        : 'bg-dark-800/50 text-dark-300 hover:text-white hover:bg-dark-700'
                    }`}
                  >
                    {mood.charAt(0).toUpperCase() + mood.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Generated Playlist */}
      {generatedTracks.length > 0 && (
        <div>
          {/* Playlist Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="section-title mb-1">
                {detectedMood?.charAt(0).toUpperCase() + detectedMood?.slice(1)} Playlist
              </h2>
              <p className="text-dark-400">{generatedTracks.length} tracks generated for your mood</p>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={handleSaveAsPlaylist}
                disabled={isSaving}
                className="btn-secondary flex items-center gap-2"
              >
                {isSaving ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Save className="w-5 h-5" />
                )}
                Save as Playlist
              </button>
              <button onClick={handlePlayAll} className="btn-primary flex items-center gap-2">
                <Play className="w-5 h-5" />
                Play All
              </button>
            </div>
          </div>

          {/* Track Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {generatedTracks.map((track, index) => (
              <TrackCard
                key={track.id}
                track={track}
                tracks={generatedTracks}
                index={index}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && generatedTracks.length === 0 && (
        <div className="glass-card p-12 text-center">
          <Music2 className="w-16 h-16 text-dark-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No playlist generated yet</h3>
          <p className="text-dark-400">Enter your mood above to generate a personalized playlist</p>
        </div>
      )}
    </div>
  );
};

export default MoodPlaylist;
