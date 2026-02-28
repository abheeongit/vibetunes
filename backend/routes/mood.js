import express from 'express';
import axios from 'axios';
import dotenv from 'dotenv';
import { authenticateToken } from '../middleware/auth.js';

dotenv.config();

const router = express.Router();
const JAMENDO_API = 'https://api.jamendo.com/v3.0';
const CLIENT_ID = process.env.JAMENDO_CLIENT_ID || 'your_client_id';

// Mood to genre/tag mapping
const moodMappings = {
  // Happy/Upbeat moods
  happy: { tags: 'pop,upbeat,happy', speed: 'high', order: 'popularity_week' },
  excited: { tags: 'electronic,dance,energetic', speed: 'veryhigh', order: 'popularity_week' },
  energetic: { tags: 'rock,electronic,energetic', speed: 'veryhigh', order: 'popularity_week' },
  joyful: { tags: 'pop,indie,happy', speed: 'high', order: 'popularity_week' },
  uplifting: { tags: 'inspirational,upbeat,positive', speed: 'medium', order: 'popularity_week' },
  
  // Calm/Relaxed moods
  calm: { tags: 'ambient,chill,relaxing', speed: 'low', order: 'popularity_week' },
  relaxed: { tags: 'lounge,chill,ambient', speed: 'low', order: 'popularity_week' },
  peaceful: { tags: 'classical,ambient,peaceful', speed: 'verylow', order: 'popularity_week' },
  sleepy: { tags: 'ambient,sleep,calm', speed: 'verylow', order: 'popularity_week' },
  meditative: { tags: 'meditation,ambient,spiritual', speed: 'verylow', order: 'popularity_week' },
  
  // Sad moods
  sad: { tags: 'sad,melancholic,emotional', speed: 'low', order: 'popularity_week' },
  melancholy: { tags: 'melancholic,acoustic,emotional', speed: 'low', order: 'popularity_week' },
  nostalgic: { tags: 'nostalgic,indie,acoustic', speed: 'medium', order: 'popularity_week' },
  heartbroken: { tags: 'sad,ballad,emotional', speed: 'low', order: 'popularity_week' },
  
  // Focused moods
  focused: { tags: 'electronic,ambient,instrumental', speed: 'medium', order: 'popularity_week' },
  productive: { tags: 'electronic,chillout,focus', speed: 'medium', order: 'popularity_week' },
  studying: { tags: 'classical,ambient,instrumental', speed: 'low', order: 'popularity_week' },
  working: { tags: 'lofi,chill,instrumental', speed: 'medium', order: 'popularity_week' },
  
  // Intense moods
  angry: { tags: 'metal,rock,aggressive', speed: 'veryhigh', order: 'popularity_week' },
  intense: { tags: 'metal,electronic,intense', speed: 'veryhigh', order: 'popularity_week' },
  powerful: { tags: 'epic,cinematic,powerful', speed: 'high', order: 'popularity_week' },
  
  // Romantic moods
  romantic: { tags: 'romantic,love,acoustic', speed: 'medium', order: 'popularity_week' },
  loving: { tags: 'love,romantic,ballad', speed: 'medium', order: 'popularity_week' },
  sensual: { tags: 'rnb,soul,sensual', speed: 'medium', order: 'popularity_week' },
  
  // Party moods
  party: { tags: 'dance,electronic,party', speed: 'veryhigh', order: 'popularity_week' },
  dancing: { tags: 'dance,disco,electronic', speed: 'veryhigh', order: 'popularity_week' },
  celebration: { tags: 'party,upbeat,dance', speed: 'high', order: 'popularity_week' },
  
  // Adventure/Action
  adventurous: { tags: 'epic,cinematic,adventure', speed: 'high', order: 'popularity_week' },
  motivated: { tags: 'motivational,inspirational,energetic', speed: 'high', order: 'popularity_week' },
  workout: { tags: 'workout,energetic,electronic', speed: 'veryhigh', order: 'popularity_week' },
  running: { tags: 'running,energetic,electronic', speed: 'veryhigh', order: 'popularity_week' },
  
  // Chill/Lounge
  chill: { tags: 'chill,lounge,ambient', speed: 'medium', order: 'popularity_week' },
  lounge: { tags: 'lounge,jazz,chill', speed: 'medium', order: 'popularity_week' },
  coffee: { tags: 'jazz,acoustic,chill', speed: 'medium', order: 'popularity_week' },
  
  // Default
  default: { tags: 'pop,rock,electronic', speed: 'medium', order: 'popularity_week' }
};

// Analyze mood text and return best matching mood
const analyzeMood = (moodText) => {
  const text = moodText.toLowerCase().trim();
  
  // Direct match
  if (moodMappings[text]) {
    return { mood: text, ...moodMappings[text] };
  }
  
  // Keyword matching
  const moodKeywords = {
    happy: ['happy', 'joy', 'joyful', 'cheerful', 'glad', 'delighted', 'pleased', 'good'],
    excited: ['excited', 'thrilled', 'ecstatic', 'pumped', 'hyped', 'stoked'],
    energetic: ['energetic', 'energy', 'active', 'dynamic', 'lively', 'vibrant'],
    calm: ['calm', 'serene', 'tranquil', 'quiet', 'still'],
    relaxed: ['relaxed', 'relaxing', 'chill', 'laid back', 'easygoing', 'unwind'],
    peaceful: ['peaceful', 'peace', 'harmony', 'zen'],
    sad: ['sad', 'down', 'blue', 'unhappy', 'depressed', 'gloomy', 'crying'],
    melancholy: ['melancholy', 'wistful', 'bittersweet', 'longing'],
    nostalgic: ['nostalgic', 'nostalgia', 'memories', 'remember', 'past'],
    focused: ['focused', 'focus', 'concentrate', 'concentration', 'attention'],
    productive: ['productive', 'work', 'productivity', 'efficient'],
    studying: ['study', 'studying', 'learn', 'learning', 'homework', 'exam'],
    angry: ['angry', 'mad', 'furious', 'rage', 'frustrated', 'annoyed'],
    intense: ['intense', 'fierce', 'powerful', 'strong'],
    romantic: ['romantic', 'romance', 'love', 'loving', 'date', 'valentine'],
    party: ['party', 'celebrate', 'fun', 'friends', 'night out', 'club'],
    dancing: ['dance', 'dancing', 'disco', 'groove'],
    adventurous: ['adventure', 'adventurous', 'explore', 'travel', 'journey'],
    motivated: ['motivated', 'motivation', 'inspire', 'inspired', 'ambitious'],
    workout: ['workout', 'gym', 'exercise', 'fitness', 'training'],
    running: ['running', 'run', 'jog', 'jogging', 'cardio'],
    chill: ['chill', 'chillin', 'hanging', 'vibes', 'vibe'],
    sleepy: ['sleepy', 'tired', 'sleep', 'bedtime', 'night', 'rest']
  };
  
  for (const [mood, keywords] of Object.entries(moodKeywords)) {
    for (const keyword of keywords) {
      if (text.includes(keyword)) {
        return { mood, ...moodMappings[mood] };
      }
    }
  }
  
  return { mood: 'default', ...moodMappings.default };
};

// Generate mood-based playlist
router.post('/generate', authenticateToken, async (req, res) => {
  try {
    const { mood, limit = 20 } = req.body;

    if (!mood) {
      return res.status(400).json({ error: 'Mood text required' });
    }

    const moodAnalysis = analyzeMood(mood);
    
    // Build Jamendo request
    const params = {
      client_id: CLIENT_ID,
      format: 'json',
      limit,
      tags: moodAnalysis.tags,
      include: 'musicinfo',
      audioformat: 'mp32',
      order: moodAnalysis.order
    };

    // Add speed filter if available
    if (moodAnalysis.speed) {
      params.speed = moodAnalysis.speed;
    }

    const response = await axios.get(`${JAMENDO_API}/tracks`, { params });

    const tracks = response.data.results.map(track => ({
      id: track.id,
      name: track.name,
      artist_name: track.artist_name,
      album_name: track.album_name,
      duration: track.duration,
      thumbnail: track.album_image || track.image,
      audio_url: track.audio,
      genre: track.musicinfo?.tags?.genres?.[0] || 'Unknown'
    }));

    res.json({
      mood: moodAnalysis.mood,
      detected_mood: moodAnalysis.mood,
      tags_used: moodAnalysis.tags,
      tracks,
      total: tracks.length
    });
  } catch (error) {
    console.error('Mood generate error:', error.message);
    res.status(500).json({ error: 'Failed to generate mood playlist' });
  }
});

// Get available moods
router.get('/moods', (req, res) => {
  const moods = Object.keys(moodMappings).filter(m => m !== 'default').map(mood => ({
    name: mood,
    label: mood.charAt(0).toUpperCase() + mood.slice(1),
    tags: moodMappings[mood].tags
  }));

  res.json({ moods });
});

export default router;
