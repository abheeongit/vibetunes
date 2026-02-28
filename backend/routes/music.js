import express from 'express';
import axios from 'axios';
import dotenv from 'dotenv';
import { authenticateToken } from '../middleware/auth.js';

dotenv.config();

const router = express.Router();
const JAMENDO_API = 'https://api.jamendo.com/v3.0';
const CLIENT_ID = process.env.JAMENDO_CLIENT_ID || 'your_client_id';

// Helper to format track data
const formatTrack = (track) => ({
  id: track.id,
  name: track.name,
  artist_name: track.artist_name,
  artist_id: track.artist_id,
  album_name: track.album_name,
  album_id: track.album_id,
  duration: track.duration,
  thumbnail: track.album_image || track.image,
  audio_url: track.audio,
  audiodownload: track.audiodownload,
  genre: track.musicinfo?.tags?.genres?.[0] || 'Unknown',
  release_date: track.releasedate,
  position: track.position
});

// Search tracks
router.get('/search', async (req, res) => {
  try {
    const { query, limit = 20, offset = 0 } = req.query;

    if (!query) {
      return res.status(400).json({ error: 'Search query required' });
    }

    const response = await axios.get(`${JAMENDO_API}/tracks`, {
      params: {
        client_id: CLIENT_ID,
        format: 'json',
        limit,
        offset,
        search: query,
        include: 'musicinfo',
        audioformat: 'mp32'
      }
    });

    const tracks = response.data.results.map(formatTrack);
    
    res.json({
      tracks,
      total: response.data.headers.results_count,
      query
    });
  } catch (error) {
    console.error('Search error:', error.message);
    res.status(500).json({ error: 'Failed to search tracks' });
  }
});

// Get trending/popular tracks
router.get('/trending', async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;

    const response = await axios.get(`${JAMENDO_API}/tracks`, {
      params: {
        client_id: CLIENT_ID,
        format: 'json',
        limit,
        offset,
        order: 'popularity_week',
        include: 'musicinfo',
        audioformat: 'mp32'
      }
    });

    const tracks = response.data.results.map(formatTrack);
    
    res.json({ tracks });
  } catch (error) {
    console.error('Trending error:', error.message);
    res.status(500).json({ error: 'Failed to get trending tracks' });
  }
});

// Get tracks by genre
router.get('/genre/:genre', async (req, res) => {
  try {
    const { genre } = req.params;
    const { limit = 20, offset = 0 } = req.query;

    const response = await axios.get(`${JAMENDO_API}/tracks`, {
      params: {
        client_id: CLIENT_ID,
        format: 'json',
        limit,
        offset,
        tags: genre,
        include: 'musicinfo',
        audioformat: 'mp32',
        order: 'popularity_week'
      }
    });

    const tracks = response.data.results.map(formatTrack);
    
    res.json({ tracks, genre });
  } catch (error) {
    console.error('Genre tracks error:', error.message);
    res.status(500).json({ error: 'Failed to get tracks by genre' });
  }
});

// Get single track by ID
router.get('/track/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const response = await axios.get(`${JAMENDO_API}/tracks`, {
      params: {
        client_id: CLIENT_ID,
        format: 'json',
        id,
        include: 'musicinfo',
        audioformat: 'mp32'
      }
    });

    if (response.data.results.length === 0) {
      return res.status(404).json({ error: 'Track not found' });
    }

    const track = formatTrack(response.data.results[0]);
    
    res.json({ track });
  } catch (error) {
    console.error('Get track error:', error.message);
    res.status(500).json({ error: 'Failed to get track' });
  }
});

// Get new releases
router.get('/new-releases', async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;

    const response = await axios.get(`${JAMENDO_API}/tracks`, {
      params: {
        client_id: CLIENT_ID,
        format: 'json',
        limit,
        offset,
        order: 'releasedate_desc',
        include: 'musicinfo',
        audioformat: 'mp32'
      }
    });

    const tracks = response.data.results.map(formatTrack);
    
    res.json({ tracks });
  } catch (error) {
    console.error('New releases error:', error.message);
    res.status(500).json({ error: 'Failed to get new releases' });
  }
});

// Get albums
router.get('/albums', async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;

    const response = await axios.get(`${JAMENDO_API}/albums`, {
      params: {
        client_id: CLIENT_ID,
        format: 'json',
        limit,
        offset,
        order: 'popularity_week'
      }
    });

    const albums = response.data.results.map(album => ({
      id: album.id,
      name: album.name,
      artist_name: album.artist_name,
      artist_id: album.artist_id,
      image: album.image,
      release_date: album.releasedate
    }));
    
    res.json({ albums });
  } catch (error) {
    console.error('Albums error:', error.message);
    res.status(500).json({ error: 'Failed to get albums' });
  }
});

// Get album tracks
router.get('/album/:id/tracks', async (req, res) => {
  try {
    const { id } = req.params;

    const response = await axios.get(`${JAMENDO_API}/albums/tracks`, {
      params: {
        client_id: CLIENT_ID,
        format: 'json',
        id,
        include: 'musicinfo',
        audioformat: 'mp32'
      }
    });

    if (response.data.results.length === 0) {
      return res.status(404).json({ error: 'Album not found' });
    }

    const album = response.data.results[0];
    const tracks = album.tracks.map(formatTrack);
    
    res.json({ 
      album: {
        id: album.id,
        name: album.name,
        artist_name: album.artist_name,
        image: album.image
      },
      tracks 
    });
  } catch (error) {
    console.error('Album tracks error:', error.message);
    res.status(500).json({ error: 'Failed to get album tracks' });
  }
});

// Get artists
router.get('/artists', async (req, res) => {
  try {
    const { limit = 20, offset = 0, search } = req.query;

    const params = {
      client_id: CLIENT_ID,
      format: 'json',
      limit,
      offset,
      order: 'popularity_week'
    };

    if (search) {
      params.namesearch = search;
    }

    const response = await axios.get(`${JAMENDO_API}/artists`, { params });

    const artists = response.data.results.map(artist => ({
      id: artist.id,
      name: artist.name,
      image: artist.image,
      join_date: artist.joindate
    }));
    
    res.json({ artists });
  } catch (error) {
    console.error('Artists error:', error.message);
    res.status(500).json({ error: 'Failed to get artists' });
  }
});

// Get genres/tags
router.get('/genres', async (req, res) => {
  // Jamendo popular genres
  const genres = [
    { id: 'pop', name: 'Pop', color: '#FF6B6B' },
    { id: 'rock', name: 'Rock', color: '#4ECDC4' },
    { id: 'electronic', name: 'Electronic', color: '#45B7D1' },
    { id: 'hiphop', name: 'Hip Hop', color: '#96CEB4' },
    { id: 'jazz', name: 'Jazz', color: '#FFEAA7' },
    { id: 'classical', name: 'Classical', color: '#DDA0DD' },
    { id: 'ambient', name: 'Ambient', color: '#98D8C8' },
    { id: 'metal', name: 'Metal', color: '#F7DC6F' },
    { id: 'folk', name: 'Folk', color: '#BB8FCE' },
    { id: 'reggae', name: 'Reggae', color: '#85C1E9' },
    { id: 'blues', name: 'Blues', color: '#F8B500' },
    { id: 'country', name: 'Country', color: '#E74C3C' },
    { id: 'rnb', name: 'R&B', color: '#9B59B6' },
    { id: 'punk', name: 'Punk', color: '#1ABC9C' },
    { id: 'soul', name: 'Soul', color: '#E67E22' },
    { id: 'indie', name: 'Indie', color: '#3498DB' }
  ];
  
  res.json({ genres });
});

export default router;
