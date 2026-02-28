import express from 'express';
import pool from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Record play event
router.post('/play', authenticateToken, async (req, res) => {
  try {
    const { 
      track_id, track_name, artist_name, album_name, 
      duration, thumbnail_url, audio_url, genre, listened_duration 
    } = req.body;

    // Add to listening history
    await pool.query(
      `INSERT INTO listening_history 
       (user_id, track_id, track_name, artist_name, album_name, duration, thumbnail_url, audio_url, genre, listened_duration)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [req.user.id, track_id, track_name, artist_name, album_name, duration, thumbnail_url, audio_url, genre, listened_duration || duration]
    );

    // Update user analytics
    await pool.query(
      `INSERT INTO user_analytics (user_id, total_listening_time, tracks_played, last_active)
       VALUES ($1, $2, 1, NOW())
       ON CONFLICT (user_id) DO UPDATE SET
         total_listening_time = user_analytics.total_listening_time + $2,
         tracks_played = user_analytics.tracks_played + 1,
         last_active = NOW()`,
      [req.user.id, listened_duration || duration]
    );

    res.json({ message: 'Play recorded' });
  } catch (error) {
    console.error('Record play error:', error);
    res.status(500).json({ error: 'Failed to record play' });
  }
});

// Get listening history
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;

    const result = await pool.query(
      `SELECT * FROM listening_history 
       WHERE user_id = $1 
       ORDER BY played_at DESC 
       LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset]
    );

    res.json({ history: result.rows });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ error: 'Failed to get history' });
  }
});

// Get recently played (unique tracks)
router.get('/recent', authenticateToken, async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    const result = await pool.query(
      `SELECT DISTINCT ON (track_id) * 
       FROM listening_history 
       WHERE user_id = $1 
       ORDER BY track_id, played_at DESC 
       LIMIT $2`,
      [req.user.id, limit]
    );

    // Re-sort by played_at
    const sorted = result.rows.sort((a, b) => 
      new Date(b.played_at) - new Date(a.played_at)
    );

    res.json({ tracks: sorted });
  } catch (error) {
    console.error('Get recent error:', error);
    res.status(500).json({ error: 'Failed to get recent tracks' });
  }
});

// Clear history
router.delete('/', authenticateToken, async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM listening_history WHERE user_id = $1',
      [req.user.id]
    );

    res.json({ message: 'History cleared' });
  } catch (error) {
    console.error('Clear history error:', error);
    res.status(500).json({ error: 'Failed to clear history' });
  }
});

// Like a track
router.post('/like', authenticateToken, async (req, res) => {
  try {
    const { track_id, track_name, artist_name, album_name, duration, thumbnail_url, audio_url } = req.body;

    await pool.query(
      `INSERT INTO liked_tracks 
       (user_id, track_id, track_name, artist_name, album_name, duration, thumbnail_url, audio_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (user_id, track_id) DO NOTHING`,
      [req.user.id, track_id, track_name, artist_name, album_name, duration, thumbnail_url, audio_url]
    );

    res.json({ message: 'Track liked' });
  } catch (error) {
    console.error('Like track error:', error);
    res.status(500).json({ error: 'Failed to like track' });
  }
});

// Unlike a track
router.delete('/like/:trackId', authenticateToken, async (req, res) => {
  try {
    const { trackId } = req.params;

    await pool.query(
      'DELETE FROM liked_tracks WHERE user_id = $1 AND track_id = $2',
      [req.user.id, trackId]
    );

    res.json({ message: 'Track unliked' });
  } catch (error) {
    console.error('Unlike track error:', error);
    res.status(500).json({ error: 'Failed to unlike track' });
  }
});

// Get liked tracks
router.get('/liked', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM liked_tracks WHERE user_id = $1 ORDER BY liked_at DESC',
      [req.user.id]
    );

    res.json({ tracks: result.rows });
  } catch (error) {
    console.error('Get liked error:', error);
    res.status(500).json({ error: 'Failed to get liked tracks' });
  }
});

// Check if track is liked
router.get('/liked/:trackId', authenticateToken, async (req, res) => {
  try {
    const { trackId } = req.params;

    const result = await pool.query(
      'SELECT id FROM liked_tracks WHERE user_id = $1 AND track_id = $2',
      [req.user.id, trackId]
    );

    res.json({ liked: result.rows.length > 0 });
  } catch (error) {
    console.error('Check liked error:', error);
    res.status(500).json({ error: 'Failed to check liked status' });
  }
});

export default router;
