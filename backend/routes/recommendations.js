import express from 'express';
import axios from 'axios';
import pool from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const JAMENDO_API = 'https://api.jamendo.com/v3.0';
const CLIENT_ID = process.env.JAMENDO_CLIENT_ID;

// Get personalized recommendations based on listening history
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    // Get user's top genres
    const topGenresResult = await pool.query(
      `SELECT genre, COUNT(*) as count 
       FROM listening_history 
       WHERE user_id = $1 AND genre IS NOT NULL
       GROUP BY genre 
       ORDER BY count DESC 
       LIMIT 3`,
      [req.user.id]
    );

    // Get user's top artists
    const topArtistsResult = await pool.query(
      `SELECT artist_name, COUNT(*) as count 
       FROM listening_history 
       WHERE user_id = $1 
       GROUP BY artist_name 
       ORDER BY count DESC 
       LIMIT 5`,
      [req.user.id]
    );

    // Get recently played track IDs to exclude
    const recentlyPlayedResult = await pool.query(
      `SELECT DISTINCT track_id 
       FROM listening_history 
       WHERE user_id = $1 
       ORDER BY played_at DESC 
       LIMIT 50`,
      [req.user.id]
    );
    const playedIds = recentlyPlayedResult.rows.map(r => r.track_id);

    const topGenres = topGenresResult.rows.map(r => r.genre);
    const recommendations = [];

    // Fetch tracks from favorite genres
    for (const genre of topGenres) {
      try {
        const response = await axios.get(`${JAMENDO_API}/tracks`, {
          params: {
            client_id: CLIENT_ID,
            format: 'json',
            limit: Math.ceil(limit / topGenres.length),
            tags: genre,
            order: 'popularity_total',
            include: 'musicinfo',
            audioformat: 'mp32'
          }
        });

        const tracks = response.data.results
          .filter(track => !playedIds.includes(track.id.toString()))
          .map(track => ({
            id: track.id,
            name: track.name,
            artist_id: track.artist_id,
            artist_name: track.artist_name,
            album_name: track.album_name,
            album_id: track.album_id,
            duration: track.duration,
            thumbnail: track.album_image || track.image,
            audio_url: track.audio,
            genre: genre,
            recommendation_reason: `Based on your love for ${genre}`
          }));

        recommendations.push(...tracks);
      } catch (error) {
        console.error(`Failed to fetch recommendations for genre ${genre}:`, error.message);
      }
    }

    // Shuffle recommendations
    const shuffled = recommendations.sort(() => Math.random() - 0.5);

    res.json({
      tracks: shuffled.slice(0, limit),
      based_on: {
        genres: topGenres,
        artists: topArtistsResult.rows.map(r => r.artist_name)
      }
    });
  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({ error: 'Failed to get recommendations' });
  }
});

// Get similar tracks to a specific track
router.get('/similar/:trackId', authenticateToken, async (req, res) => {
  try {
    const { trackId } = req.params;
    const { limit = 10 } = req.query;

    // First get the track info
    const trackResponse = await axios.get(`${JAMENDO_API}/tracks`, {
      params: {
        client_id: CLIENT_ID,
        format: 'json',
        id: trackId
      }
    });

    if (trackResponse.data.results.length === 0) {
      return res.status(404).json({ error: 'Track not found' });
    }

    const track = trackResponse.data.results[0];

    // Get similar tracks by the same artist
    const artistResponse = await axios.get(`${JAMENDO_API}/tracks`, {
      params: {
        client_id: CLIENT_ID,
        format: 'json',
        limit: Math.ceil(limit / 2),
        artist_id: track.artist_id,
        order: 'popularity_total',
        audioformat: 'mp32'
      }
    });

    // Get similar tracks by tags/genre
    const tagsResponse = await axios.get(`${JAMENDO_API}/tracks`, {
      params: {
        client_id: CLIENT_ID,
        format: 'json',
        limit: Math.ceil(limit / 2),
        tags: track.musicinfo?.vocalinstrumental || 'vocal',
        order: 'popularity_total',
        audioformat: 'mp32'
      }
    });

    const allTracks = [
      ...artistResponse.data.results.map(t => ({
        id: t.id,
        name: t.name,
        artist_id: t.artist_id,
        artist_name: t.artist_name,
        album_name: t.album_name,
        duration: t.duration,
        thumbnail: t.album_image || t.image,
        audio_url: t.audio,
        similarity_reason: 'Same artist'
      })),
      ...tagsResponse.data.results.map(t => ({
        id: t.id,
        name: t.name,
        artist_id: t.artist_id,
        artist_name: t.artist_name,
        album_name: t.album_name,
        duration: t.duration,
        thumbnail: t.album_image || t.image,
        audio_url: t.audio,
        similarity_reason: 'Similar style'
      }))
    ].filter(t => t.id.toString() !== trackId);

    // Dedupe
    const uniqueTracks = [...new Map(allTracks.map(t => [t.id, t])).values()];

    res.json({
      original_track: {
        id: track.id,
        name: track.name,
        artist_name: track.artist_name
      },
      similar_tracks: uniqueTracks.slice(0, limit)
    });
  } catch (error) {
    console.error('Get similar tracks error:', error);
    res.status(500).json({ error: 'Failed to get similar tracks' });
  }
});

// Create a "Discover Weekly" style playlist
router.get('/discover-weekly', authenticateToken, async (req, res) => {
  try {
    const { limit = 30 } = req.query;

    // Get user's listening patterns for the past week
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const patternsResult = await pool.query(
      `SELECT genre, artist_name, COUNT(*) as count
       FROM listening_history 
       WHERE user_id = $1 AND played_at > $2 AND genre IS NOT NULL
       GROUP BY genre, artist_name
       ORDER BY count DESC
       LIMIT 10`,
      [req.user.id, weekAgo.toISOString()]
    );

    const patterns = patternsResult.rows;
    const genreWeights = {};
    
    patterns.forEach(p => {
      if (p.genre) {
        genreWeights[p.genre] = (genreWeights[p.genre] || 0) + parseInt(p.count);
      }
    });

    // Get tracks excluding recently played
    const recentResult = await pool.query(
      `SELECT DISTINCT track_id FROM listening_history WHERE user_id = $1 LIMIT 100`,
      [req.user.id]
    );
    const recentIds = recentResult.rows.map(r => r.track_id);

    const topGenres = Object.keys(genreWeights).slice(0, 3);
    const tracks = [];

    for (const genre of topGenres.length > 0 ? topGenres : ['pop', 'rock', 'electronic']) {
      try {
        const response = await axios.get(`${JAMENDO_API}/tracks`, {
          params: {
            client_id: CLIENT_ID,
            format: 'json',
            limit: Math.ceil(limit / 3),
            tags: genre,
            order: 'releasedate_desc',
            audioformat: 'mp32'
          }
        });

        const genreTracks = response.data.results
          .filter(t => !recentIds.includes(t.id.toString()))
          .map(t => ({
            id: t.id,
            name: t.name,
            artist_id: t.artist_id,
            artist_name: t.artist_name,
            album_name: t.album_name,
            duration: t.duration,
            thumbnail: t.album_image || t.image,
            audio_url: t.audio,
            genre: genre
          }));

        tracks.push(...genreTracks);
      } catch (error) {
        console.error(`Failed to fetch discover tracks for ${genre}:`, error.message);
      }
    }

    // Shuffle for variety
    const shuffled = tracks.sort(() => Math.random() - 0.5).slice(0, limit);

    res.json({
      playlist_name: 'Discover Weekly',
      description: `Fresh picks based on your listening habits`,
      tracks: shuffled,
      generated_at: new Date().toISOString()
    });
  } catch (error) {
    console.error('Discover Weekly error:', error);
    res.status(500).json({ error: 'Failed to generate Discover Weekly' });
  }
});

// Get "Radio" station based on a seed track
router.get('/radio/:trackId', authenticateToken, async (req, res) => {
  try {
    const { trackId } = req.params;
    const { limit = 25 } = req.query;

    // Get seed track info
    const trackResponse = await axios.get(`${JAMENDO_API}/tracks`, {
      params: {
        client_id: CLIENT_ID,
        format: 'json',
        id: trackId,
        include: 'musicinfo'
      }
    });

    if (trackResponse.data.results.length === 0) {
      return res.status(404).json({ error: 'Seed track not found' });
    }

    const seedTrack = trackResponse.data.results[0];
    const tags = seedTrack.musicinfo?.tags?.genres?.[0] || 'pop';

    // Get similar tracks
    const radioResponse = await axios.get(`${JAMENDO_API}/tracks`, {
      params: {
        client_id: CLIENT_ID,
        format: 'json',
        limit: limit,
        tags: tags,
        order: 'popularity_total',
        audioformat: 'mp32'
      }
    });

    const radioTracks = radioResponse.data.results.map(t => ({
      id: t.id,
      name: t.name,
      artist_id: t.artist_id,
      artist_name: t.artist_name,
      album_name: t.album_name,
      duration: t.duration,
      thumbnail: t.album_image || t.image,
      audio_url: t.audio
    }));

    res.json({
      station_name: `${seedTrack.name} Radio`,
      seed_track: {
        id: seedTrack.id,
        name: seedTrack.name,
        artist_name: seedTrack.artist_name
      },
      tracks: radioTracks
    });
  } catch (error) {
    console.error('Radio station error:', error);
    res.status(500).json({ error: 'Failed to create radio station' });
  }
});

export default router;
