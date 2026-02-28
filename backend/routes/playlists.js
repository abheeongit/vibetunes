import express from 'express';
import pool from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all playlists for user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, 
        (SELECT COUNT(*) FROM playlist_tracks pt WHERE pt.playlist_id = p.id) as track_count,
        (SELECT SUM(duration) FROM playlist_tracks pt WHERE pt.playlist_id = p.id) as total_duration
       FROM playlists p 
       WHERE p.user_id = $1 
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );

    res.json({ playlists: result.rows });
  } catch (error) {
    console.error('Get playlists error:', error);
    res.status(500).json({ error: 'Failed to get playlists' });
  }
});

// Create playlist
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, description, cover_image, is_public } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Playlist name required' });
    }

    const result = await pool.query(
      `INSERT INTO playlists (user_id, name, description, cover_image, is_public)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.user.id, name, description, cover_image, is_public || false]
    );

    res.status(201).json({ playlist: result.rows[0] });
  } catch (error) {
    console.error('Create playlist error:', error);
    res.status(500).json({ error: 'Failed to create playlist' });
  }
});

// Get single playlist with tracks
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Get playlist
    const playlistResult = await pool.query(
      `SELECT * FROM playlists WHERE id = $1 AND (user_id = $2 OR is_public = true)`,
      [id, req.user.id]
    );

    if (playlistResult.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    // Get tracks
    const tracksResult = await pool.query(
      `SELECT * FROM playlist_tracks WHERE playlist_id = $1 ORDER BY position ASC`,
      [id]
    );

    res.json({
      playlist: playlistResult.rows[0],
      tracks: tracksResult.rows
    });
  } catch (error) {
    console.error('Get playlist error:', error);
    res.status(500).json({ error: 'Failed to get playlist' });
  }
});

// Update playlist
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, cover_image, is_public } = req.body;

    const result = await pool.query(
      `UPDATE playlists 
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           cover_image = COALESCE($3, cover_image),
           is_public = COALESCE($4, is_public)
       WHERE id = $5 AND user_id = $6
       RETURNING *`,
      [name, description, cover_image, is_public, id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    res.json({ playlist: result.rows[0] });
  } catch (error) {
    console.error('Update playlist error:', error);
    res.status(500).json({ error: 'Failed to update playlist' });
  }
});

// Delete playlist
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM playlists WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    res.json({ message: 'Playlist deleted' });
  } catch (error) {
    console.error('Delete playlist error:', error);
    res.status(500).json({ error: 'Failed to delete playlist' });
  }
});

// Add track to playlist
router.post('/:id/tracks', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { track_id, track_name, artist_name, album_name, duration, thumbnail_url, audio_url } = req.body;

    // Verify playlist ownership
    const playlistCheck = await pool.query(
      'SELECT id FROM playlists WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (playlistCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    // Get next position
    const positionResult = await pool.query(
      'SELECT COALESCE(MAX(position), 0) + 1 as next_pos FROM playlist_tracks WHERE playlist_id = $1',
      [id]
    );

    const position = positionResult.rows[0].next_pos;

    const result = await pool.query(
      `INSERT INTO playlist_tracks 
       (playlist_id, track_id, track_name, artist_name, album_name, duration, thumbnail_url, audio_url, position)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [id, track_id, track_name, artist_name, album_name, duration, thumbnail_url, audio_url, position]
    );

    res.status(201).json({ track: result.rows[0] });
  } catch (error) {
    console.error('Add track error:', error);
    res.status(500).json({ error: 'Failed to add track' });
  }
});

// Remove track from playlist
router.delete('/:id/tracks/:trackId', authenticateToken, async (req, res) => {
  try {
    const { id, trackId } = req.params;

    // Verify playlist ownership
    const playlistCheck = await pool.query(
      'SELECT id FROM playlists WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (playlistCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    const result = await pool.query(
      'DELETE FROM playlist_tracks WHERE id = $1 AND playlist_id = $2 RETURNING id',
      [trackId, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Track not found in playlist' });
    }

    res.json({ message: 'Track removed from playlist' });
  } catch (error) {
    console.error('Remove track error:', error);
    res.status(500).json({ error: 'Failed to remove track' });
  }
});

// Reorder tracks in playlist
router.put('/:id/reorder', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { trackIds } = req.body; // Array of track IDs in new order

    // Verify playlist ownership
    const playlistCheck = await pool.query(
      'SELECT id FROM playlists WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (playlistCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    // Update positions
    for (let i = 0; i < trackIds.length; i++) {
      await pool.query(
        'UPDATE playlist_tracks SET position = $1 WHERE id = $2 AND playlist_id = $3',
        [i + 1, trackIds[i], id]
      );
    }

    res.json({ message: 'Playlist reordered' });
  } catch (error) {
    console.error('Reorder error:', error);
    res.status(500).json({ error: 'Failed to reorder playlist' });
  }
});

export default router;
