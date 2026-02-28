import express from 'express';
import pool from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get user analytics overview
router.get('/', authenticateToken, async (req, res) => {
  try {
    // Get basic analytics
    const analyticsResult = await pool.query(
      'SELECT * FROM user_analytics WHERE user_id = $1',
      [req.user.id]
    );

    const analytics = analyticsResult.rows[0] || {
      total_listening_time: 0,
      tracks_played: 0
    };

    // Get playlist count
    const playlistResult = await pool.query(
      'SELECT COUNT(*) as count FROM playlists WHERE user_id = $1',
      [req.user.id]
    );

    // Get liked tracks count
    const likedResult = await pool.query(
      'SELECT COUNT(*) as count FROM liked_tracks WHERE user_id = $1',
      [req.user.id]
    );

    res.json({
      total_listening_time: analytics.total_listening_time || 0,
      tracks_played: analytics.tracks_played || 0,
      playlist_count: parseInt(playlistResult.rows[0].count),
      liked_tracks_count: parseInt(likedResult.rows[0].count),
      last_active: analytics.last_active
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Failed to get analytics' });
  }
});

// Get most played tracks
router.get('/top-tracks', authenticateToken, async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const result = await pool.query(
      `SELECT track_id, track_name, artist_name, album_name, thumbnail_url, audio_url, duration,
              COUNT(*) as play_count,
              SUM(listened_duration) as total_time
       FROM listening_history 
       WHERE user_id = $1 
       GROUP BY track_id, track_name, artist_name, album_name, thumbnail_url, audio_url, duration
       ORDER BY play_count DESC 
       LIMIT $2`,
      [req.user.id, limit]
    );

    res.json({ tracks: result.rows });
  } catch (error) {
    console.error('Get top tracks error:', error);
    res.status(500).json({ error: 'Failed to get top tracks' });
  }
});

// Get most played genres
router.get('/top-genres', authenticateToken, async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const result = await pool.query(
      `SELECT genre, COUNT(*) as play_count, SUM(listened_duration) as total_time
       FROM listening_history 
       WHERE user_id = $1 AND genre IS NOT NULL
       GROUP BY genre
       ORDER BY play_count DESC 
       LIMIT $2`,
      [req.user.id, limit]
    );

    res.json({ genres: result.rows });
  } catch (error) {
    console.error('Get top genres error:', error);
    res.status(500).json({ error: 'Failed to get top genres' });
  }
});

// Get most played artists
router.get('/top-artists', authenticateToken, async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const result = await pool.query(
      `SELECT artist_name, COUNT(*) as play_count, SUM(listened_duration) as total_time
       FROM listening_history 
       WHERE user_id = $1 
       GROUP BY artist_name
       ORDER BY play_count DESC 
       LIMIT $2`,
      [req.user.id, limit]
    );

    res.json({ artists: result.rows });
  } catch (error) {
    console.error('Get top artists error:', error);
    res.status(500).json({ error: 'Failed to get top artists' });
  }
});

// Get listening activity by day
router.get('/activity', authenticateToken, async (req, res) => {
  try {
    const { days = 30 } = req.query;

    const result = await pool.query(
      `SELECT DATE(played_at) as date, 
              COUNT(*) as tracks_played,
              SUM(listened_duration) as listening_time
       FROM listening_history 
       WHERE user_id = $1 AND played_at > NOW() - INTERVAL '${days} days'
       GROUP BY DATE(played_at)
       ORDER BY date DESC`,
      [req.user.id]
    );

    res.json({ activity: result.rows });
  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({ error: 'Failed to get activity' });
  }
});

// Get listening stats by hour
router.get('/hourly-stats', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT EXTRACT(HOUR FROM played_at) as hour, 
              COUNT(*) as play_count
       FROM listening_history 
       WHERE user_id = $1 
       GROUP BY EXTRACT(HOUR FROM played_at)
       ORDER BY hour`,
      [req.user.id]
    );

    res.json({ stats: result.rows });
  } catch (error) {
    console.error('Get hourly stats error:', error);
    res.status(500).json({ error: 'Failed to get hourly stats' });
  }
});

export default router;
