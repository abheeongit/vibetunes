import express from 'express';
import pool from '../config/database.js';
import { authenticateToken as auth } from '../middleware/auth.js';

const router = express.Router();

// Search users to add as friends
router.get('/search', auth, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) {
      return res.json([]);
    }

    const result = await pool.query(`
      SELECT u.id, u.username, u.avatar_url, 
             up.bio, up.listening_status, up.currently_listening,
             (SELECT COUNT(*) FROM friendships f 
              WHERE (f.requester_id = u.id OR f.addressee_id = u.id) 
              AND f.status = 'accepted') as friend_count
      FROM users u
      LEFT JOIN user_profiles up ON u.id = up.user_id
      WHERE u.id != $1 
        AND (LOWER(u.username) LIKE LOWER($2) OR LOWER(u.email) LIKE LOWER($2))
      LIMIT 20
    `, [req.user.id, `%${q}%`]);

    // Add friendship status for each user
    const usersWithStatus = await Promise.all(result.rows.map(async (user) => {
      const friendshipResult = await pool.query(`
        SELECT status, requester_id FROM friendships 
        WHERE (requester_id = $1 AND addressee_id = $2) 
           OR (requester_id = $2 AND addressee_id = $1)
      `, [req.user.id, user.id]);

      let friendshipStatus = 'none';
      if (friendshipResult.rows.length > 0) {
        const fs = friendshipResult.rows[0];
        if (fs.status === 'accepted') {
          friendshipStatus = 'friends';
        } else if (fs.status === 'pending') {
          friendshipStatus = fs.requester_id === req.user.id ? 'pending_sent' : 'pending_received';
        } else if (fs.status === 'blocked') {
          friendshipStatus = 'blocked';
        }
      }

      return { ...user, friendship_status: friendshipStatus };
    }));

    res.json(usersWithStatus);
  } catch (error) {
    console.error('Error searching users:', error);
    res.status(500).json({ error: 'Failed to search users' });
  }
});

// Get current user's friends
router.get('/', auth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        u.id, u.username, u.avatar_url,
        up.bio, up.listening_status, up.currently_listening, up.last_seen,
        f.created_at as friends_since
      FROM friendships f
      JOIN users u ON (
        CASE 
          WHEN f.requester_id = $1 THEN f.addressee_id = u.id
          ELSE f.requester_id = u.id
        END
      )
      LEFT JOIN user_profiles up ON u.id = up.user_id
      WHERE (f.requester_id = $1 OR f.addressee_id = $1)
        AND f.status = 'accepted'
      ORDER BY up.listening_status = 'listening' DESC, up.last_seen DESC
    `, [req.user.id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching friends:', error);
    res.status(500).json({ error: 'Failed to fetch friends' });
  }
});

// Get pending friend requests (received)
router.get('/requests', auth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        f.id as request_id,
        u.id, u.username, u.avatar_url,
        up.bio,
        f.created_at as requested_at
      FROM friendships f
      JOIN users u ON f.requester_id = u.id
      LEFT JOIN user_profiles up ON u.id = up.user_id
      WHERE f.addressee_id = $1 AND f.status = 'pending'
      ORDER BY f.created_at DESC
    `, [req.user.id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching requests:', error);
    res.status(500).json({ error: 'Failed to fetch friend requests' });
  }
});

// Get sent friend requests
router.get('/requests/sent', auth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        f.id as request_id,
        u.id, u.username, u.avatar_url,
        up.bio,
        f.created_at as requested_at
      FROM friendships f
      JOIN users u ON f.addressee_id = u.id
      LEFT JOIN user_profiles up ON u.id = up.user_id
      WHERE f.requester_id = $1 AND f.status = 'pending'
      ORDER BY f.created_at DESC
    `, [req.user.id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching sent requests:', error);
    res.status(500).json({ error: 'Failed to fetch sent requests' });
  }
});

// Send friend request
router.post('/request/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;

    if (userId === req.user.id) {
      return res.status(400).json({ error: 'Cannot send friend request to yourself' });
    }

    // Check if friendship already exists
    const existing = await pool.query(`
      SELECT id, status FROM friendships 
      WHERE (requester_id = $1 AND addressee_id = $2) 
         OR (requester_id = $2 AND addressee_id = $1)
    `, [req.user.id, userId]);

    if (existing.rows.length > 0) {
      const fs = existing.rows[0];
      if (fs.status === 'accepted') {
        return res.status(400).json({ error: 'Already friends' });
      }
      if (fs.status === 'pending') {
        return res.status(400).json({ error: 'Friend request already pending' });
      }
      if (fs.status === 'blocked') {
        return res.status(400).json({ error: 'Cannot send request' });
      }
    }

    // Create friend request
    const result = await pool.query(`
      INSERT INTO friendships (requester_id, addressee_id, status)
      VALUES ($1, $2, 'pending')
      RETURNING *
    `, [req.user.id, userId]);

    // Create activity
    await pool.query(`
      INSERT INTO user_activity (user_id, activity_type, title, metadata)
      VALUES ($1, 'sent_friend_request', 'Sent a friend request', $2)
    `, [req.user.id, JSON.stringify({ to_user_id: userId })]);

    res.json({ message: 'Friend request sent', friendship: result.rows[0] });
  } catch (error) {
    console.error('Error sending friend request:', error);
    res.status(500).json({ error: 'Failed to send friend request' });
  }
});

// Accept friend request
router.post('/accept/:requestId', auth, async (req, res) => {
  try {
    const { requestId } = req.params;

    const result = await pool.query(`
      UPDATE friendships 
      SET status = 'accepted', updated_at = NOW()
      WHERE id = $1 AND addressee_id = $2 AND status = 'pending'
      RETURNING *
    `, [requestId, req.user.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Friend request not found' });
    }

    // Create activity for both users
    const friendship = result.rows[0];
    await pool.query(`
      INSERT INTO user_activity (user_id, activity_type, title, metadata)
      VALUES 
        ($1, 'added_friend', 'Made a new friend', $2),
        ($3, 'added_friend', 'Made a new friend', $4)
    `, [
      req.user.id, 
      JSON.stringify({ friend_id: friendship.requester_id }),
      friendship.requester_id,
      JSON.stringify({ friend_id: req.user.id })
    ]);

    res.json({ message: 'Friend request accepted', friendship: result.rows[0] });
  } catch (error) {
    console.error('Error accepting request:', error);
    res.status(500).json({ error: 'Failed to accept friend request' });
  }
});

// Decline/cancel friend request
router.delete('/request/:requestId', auth, async (req, res) => {
  try {
    const { requestId } = req.params;

    const result = await pool.query(`
      DELETE FROM friendships 
      WHERE id = $1 AND (requester_id = $2 OR addressee_id = $2) AND status = 'pending'
      RETURNING *
    `, [requestId, req.user.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Friend request not found' });
    }

    res.json({ message: 'Friend request removed' });
  } catch (error) {
    console.error('Error removing request:', error);
    res.status(500).json({ error: 'Failed to remove friend request' });
  }
});

// Remove friend
router.delete('/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(`
      DELETE FROM friendships 
      WHERE ((requester_id = $1 AND addressee_id = $2) 
          OR (requester_id = $2 AND addressee_id = $1))
        AND status = 'accepted'
      RETURNING *
    `, [req.user.id, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Friendship not found' });
    }

    res.json({ message: 'Friend removed' });
  } catch (error) {
    console.error('Error removing friend:', error);
    res.status(500).json({ error: 'Failed to remove friend' });
  }
});

// Get user profile
router.get('/profile/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;

    // Get user info
    const userResult = await pool.query(`
      SELECT u.id, u.username, u.avatar_url, u.created_at,
             up.bio, up.location, up.website, up.favorite_genres,
             up.listening_status, up.currently_listening, up.last_seen,
             up.is_public, up.show_listening_activity
      FROM users u
      LEFT JOIN user_profiles up ON u.id = up.user_id
      WHERE u.id = $1
    `, [userId]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];
    const isOwnProfile = userId === req.user.id;

    // Check if profile is public or if they're friends
    let canViewFull = isOwnProfile || user.is_public !== false;
    
    if (!canViewFull && !isOwnProfile) {
      const friendCheck = await pool.query(`
        SELECT id FROM friendships 
        WHERE ((requester_id = $1 AND addressee_id = $2) 
            OR (requester_id = $2 AND addressee_id = $1))
          AND status = 'accepted'
      `, [req.user.id, userId]);
      canViewFull = friendCheck.rows.length > 0;
    }

    // Get friendship status
    let friendshipStatus = 'none';
    if (!isOwnProfile) {
      const friendshipResult = await pool.query(`
        SELECT id, status, requester_id FROM friendships 
        WHERE (requester_id = $1 AND addressee_id = $2) 
           OR (requester_id = $2 AND addressee_id = $1)
      `, [req.user.id, userId]);

      if (friendshipResult.rows.length > 0) {
        const fs = friendshipResult.rows[0];
        if (fs.status === 'accepted') {
          friendshipStatus = 'friends';
        } else if (fs.status === 'pending') {
          friendshipStatus = fs.requester_id === req.user.id ? 'pending_sent' : 'pending_received';
        }
      }
    }

    // Get stats
    const [friendCount, playlistCount, likedCount] = await Promise.all([
      pool.query(`
        SELECT COUNT(*) as count FROM friendships 
        WHERE (requester_id = $1 OR addressee_id = $1) AND status = 'accepted'
      `, [userId]),
      pool.query(`
        SELECT COUNT(*) as count FROM playlists 
        WHERE user_id = $1 AND (is_public = true OR $2)
      `, [userId, isOwnProfile]),
      pool.query(`
        SELECT COUNT(*) as count FROM liked_tracks WHERE user_id = $1
      `, [userId])
    ]);

    // Get public playlists
    const playlists = await pool.query(`
      SELECT id, name, cover_image, created_at,
             (SELECT COUNT(*) FROM playlist_tracks WHERE playlist_id = playlists.id) as track_count
      FROM playlists 
      WHERE user_id = $1 AND (is_public = true OR $2)
      ORDER BY created_at DESC
      LIMIT 6
    `, [userId, isOwnProfile]);

    // Get recent activity
    const activity = await pool.query(`
      SELECT id, activity_type, title, description, metadata, created_at
      FROM user_activity
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT 10
    `, [userId]);

    // Get mutual friends if not own profile
    let mutualFriends = [];
    if (!isOwnProfile) {
      const mutualResult = await pool.query(`
        SELECT u.id, u.username, u.avatar_url
        FROM users u
        WHERE u.id IN (
          SELECT CASE WHEN requester_id = $1 THEN addressee_id ELSE requester_id END
          FROM friendships WHERE (requester_id = $1 OR addressee_id = $1) AND status = 'accepted'
        )
        AND u.id IN (
          SELECT CASE WHEN requester_id = $2 THEN addressee_id ELSE requester_id END
          FROM friendships WHERE (requester_id = $2 OR addressee_id = $2) AND status = 'accepted'
        )
        LIMIT 6
      `, [req.user.id, userId]);
      mutualFriends = mutualResult.rows;
    }

    res.json({
      ...user,
      is_own_profile: isOwnProfile,
      can_view_full: canViewFull,
      friendship_status: friendshipStatus,
      stats: {
        friends: parseInt(friendCount.rows[0].count),
        playlists: parseInt(playlistCount.rows[0].count),
        liked_tracks: parseInt(likedCount.rows[0].count)
      },
      playlists: playlists.rows,
      activity: activity.rows,
      mutual_friends: mutualFriends
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update own profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { bio, location, website, favorite_genres, is_public, show_listening_activity } = req.body;

    // Upsert profile
    const result = await pool.query(`
      INSERT INTO user_profiles (user_id, bio, location, website, favorite_genres, is_public, show_listening_activity)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (user_id) DO UPDATE SET
        bio = COALESCE($2, user_profiles.bio),
        location = COALESCE($3, user_profiles.location),
        website = COALESCE($4, user_profiles.website),
        favorite_genres = COALESCE($5, user_profiles.favorite_genres),
        is_public = COALESCE($6, user_profiles.is_public),
        show_listening_activity = COALESCE($7, user_profiles.show_listening_activity),
        updated_at = NOW()
      RETURNING *
    `, [req.user.id, bio, location, website, favorite_genres, is_public, show_listening_activity]);

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Update listening status (called when playing/pausing)
router.put('/status', auth, async (req, res) => {
  try {
    const { status, currently_listening } = req.body;

    await pool.query(`
      INSERT INTO user_profiles (user_id, listening_status, currently_listening, last_seen)
      VALUES ($1, $2, $3, NOW())
      ON CONFLICT (user_id) DO UPDATE SET
        listening_status = $2,
        currently_listening = $3,
        last_seen = NOW()
    `, [req.user.id, status, currently_listening]);

    res.json({ success: true });
  } catch (error) {
    console.error('Error updating status:', error);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// Get friend activity feed
router.get('/activity', auth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        ua.id, ua.activity_type, ua.title, ua.description, ua.metadata, ua.created_at,
        u.id as user_id, u.username, u.avatar_url
      FROM user_activity ua
      JOIN users u ON ua.user_id = u.id
      WHERE ua.user_id IN (
        SELECT CASE WHEN requester_id = $1 THEN addressee_id ELSE requester_id END
        FROM friendships 
        WHERE (requester_id = $1 OR addressee_id = $1) AND status = 'accepted'
      )
      OR ua.user_id = $1
      ORDER BY ua.created_at DESC
      LIMIT 50
    `, [req.user.id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching activity:', error);
    res.status(500).json({ error: 'Failed to fetch activity feed' });
  }
});

// Get suggested friends (users with mutual friends)
router.get('/suggestions', auth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        u.id, u.username, u.avatar_url,
        up.bio, up.listening_status,
        COUNT(DISTINCT mf.id) as mutual_friend_count
      FROM users u
      LEFT JOIN user_profiles up ON u.id = up.user_id
      LEFT JOIN friendships mf ON (
        (mf.requester_id = u.id OR mf.addressee_id = u.id) 
        AND mf.status = 'accepted'
        AND (mf.requester_id IN (
          SELECT CASE WHEN requester_id = $1 THEN addressee_id ELSE requester_id END
          FROM friendships WHERE (requester_id = $1 OR addressee_id = $1) AND status = 'accepted'
        ) OR mf.addressee_id IN (
          SELECT CASE WHEN requester_id = $1 THEN addressee_id ELSE requester_id END
          FROM friendships WHERE (requester_id = $1 OR addressee_id = $1) AND status = 'accepted'
        ))
      )
      WHERE u.id != $1
        AND u.id NOT IN (
          SELECT CASE WHEN requester_id = $1 THEN addressee_id ELSE requester_id END
          FROM friendships WHERE requester_id = $1 OR addressee_id = $1
        )
      GROUP BY u.id, u.username, u.avatar_url, up.bio, up.listening_status
      HAVING COUNT(DISTINCT mf.id) > 0
      ORDER BY mutual_friend_count DESC
      LIMIT 10
    `, [req.user.id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching suggestions:', error);
    res.status(500).json({ error: 'Failed to fetch suggestions' });
  }
});

export default router;
