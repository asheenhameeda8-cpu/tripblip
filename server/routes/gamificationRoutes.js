/** Gamification routes for points, badges, leaderboards, streaks, and achievements */
const express = require('express');
const router = express.Router();
const gamificationService = require('../services/gamificationService');
const authenticateJWT = require('../middleware/authenticateJWT');
const logger = require('../utils/logger');

// Get user statistics
router.get('/stats', authenticateJWT, async (req, res) => {
  try {
    const userId = req.user.userId;
    const stats = await gamificationService.getUserStats(userId);
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Failed to get user stats:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const { type = 'points', limit = 100, timeRange = null } = req.query;
    const leaderboard = await gamificationService.getLeaderboard(type, parseInt(limit), timeRange);
    
    res.json({
      success: true,
      data: {
        leaderboard,
        type,
        timeRange: timeRange || 'all'
      }
    });
  } catch (error) {
    logger.error('Failed to get leaderboard:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Award points (internal use)
router.post('/points/award', authenticateJWT, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { points, reason, adventureId } = req.body;
    
    const result = await gamificationService.awardPoints(userId, points, reason, adventureId);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Failed to award points:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get user badges
router.get('/badges', authenticateJWT, async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await require('../models/User').findById(userId);
    
    const badges = (user.stats?.badges || []).map(badgeId => {
      const badgeDef = gamificationService.BADGES[badgeId];
      return {
        badgeId,
        name: badgeDef?.name || badgeId,
        description: badgeDef?.description || '',
        points: badgeDef?.points || 0
      };
    });
    
    res.json({
      success: true,
      data: { badges }
    });
  } catch (error) {
    logger.error('Failed to get badges:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;

