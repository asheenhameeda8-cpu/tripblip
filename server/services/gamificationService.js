/** Gamification service for points, badges, leaderboards, streaks, and achievements */
const User = require('../models/User');
const Adventure = require('../models/Adventure');
const logger = require('../utils/logger');

class GamificationService {
  constructor() {
    this.BADGES = {
      first_adventure: { name: 'First Steps', points: 50, description: 'Complete your first adventure' },
      social_butterfly: { name: 'Social Butterfly', points: 100, description: 'Complete 5 adventures with friends' },
      explorer: { name: 'Explorer', points: 150, description: 'Complete 10 adventures' },
      streak_master: { name: 'Streak Master', points: 200, description: 'Maintain a 7-day streak' },
      weather_warrior: { name: 'Weather Warrior', points: 75, description: 'Complete an adventure in challenging weather' },
      night_owl: { name: 'Night Owl', points: 50, description: 'Complete 3 evening adventures' },
      early_bird: { name: 'Early Bird', points: 50, description: 'Complete 3 morning adventures' },
      adventure_hero: { name: 'Adventure Hero', points: 500, description: 'Complete 50 adventures' },
      event_host: { name: 'Event Host', points: 150, description: 'Host 5 events' },
      community_builder: { name: 'Community Builder', points: 200, description: 'Invite 10 friends' }
    };
  }

  async awardPoints(userId, points, reason, adventureId = null) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Update points
      user.stats.totalPoints = (user.stats.totalPoints || 0) + points;
      
      // Calculate level
      const newLevel = this.calculateLevel(user.stats.totalPoints);
      if (newLevel > (user.stats.level || 1)) {
        user.stats.level = newLevel;
        logger.info(`User ${userId} leveled up to level ${newLevel}`);
      }

      await user.save();

      // Check for badges
      await this.checkAndAwardBadges(userId, 'points_awarded', { points, reason, adventureId });

      logger.info(`Awarded ${points} points to user ${userId} for: ${reason}`);
      return { totalPoints: user.stats.totalPoints, level: user.stats.level || 1 };

    } catch (error) {
      logger.error('Failed to award points:', error);
      throw error;
    }
  }

  async checkAndAwardBadges(userId, action, context = {}) {
    try {
      const user = await User.findById(userId);
      if (!user) return [];

      const earnedBadges = user.stats.badges || [];
      const newBadges = [];

      // Check each badge
      for (const [badgeId, badgeDef] of Object.entries(this.BADGES)) {
        if (earnedBadges.includes(badgeId)) continue;

        if (this.checkBadgeQualification(badgeId, user, action, context)) {
          earnedBadges.push(badgeId);
          newBadges.push({
            badgeId,
            name: badgeDef.name,
            description: badgeDef.description,
            points: badgeDef.points
          });

          // Award badge points
          await this.awardPoints(userId, badgeDef.points, `Badge earned: ${badgeDef.name}`);
        }
      }

      if (newBadges.length > 0) {
        user.stats.badges = earnedBadges;
        await user.save();
        logger.info(`User ${userId} earned ${newBadges.length} new badges`);
      }

      return newBadges;

    } catch (error) {
      logger.error('Failed to check badges:', error);
      return [];
    }
  }

  checkBadgeQualification(badgeId, user, action, context) {
    const stats = user.stats || {};
    const completedAdventures = stats.adventuresCompleted || 0;
    const currentStreak = stats.streak || 0;

    const checks = {
      first_adventure: completedAdventures >= 1,
      social_butterfly: stats.socialAdventures >= 5,
      explorer: completedAdventures >= 10,
      streak_master: currentStreak >= 7,
      weather_warrior: context.challengingWeather === true,
      night_owl: stats.eveningAdventures >= 3,
      early_bird: stats.morningAdventures >= 3,
      adventure_hero: completedAdventures >= 50,
      event_host: stats.hostedEvents >= 5,
      community_builder: (user.friends || []).length >= 10
    };

    return checks[badgeId] || false;
  }

  async updateStreak(userId) {
    try {
      const user = await User.findById(userId);
      if (!user) return { currentStreak: 0 };

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const lastAdventureDate = user.stats.lastAdventureDate;
      let currentStreak = user.stats.streak || 0;

      if (lastAdventureDate) {
        const lastDate = new Date(lastAdventureDate);
        lastDate.setHours(0, 0, 0, 0);
        const daysDiff = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));

        if (daysDiff === 1) {
          // Continue streak
          currentStreak += 1;
        } else if (daysDiff === 0) {
          // Same day, no change
        } else {
          // Streak broken
          currentStreak = 1;
        }
      } else {
        // First adventure
        currentStreak = 1;
      }

      user.stats.streak = currentStreak;
      user.stats.lastAdventureDate = today;
      user.stats.longestStreak = Math.max(currentStreak, user.stats.longestStreak || 0);

      await user.save();

      logger.info(`Updated streak for user ${userId}: ${currentStreak} days`);
      return { currentStreak, longestStreak: user.stats.longestStreak };

    } catch (error) {
      logger.error('Failed to update streak:', error);
      throw error;
    }
  }

  async getLeaderboard(type = 'points', limit = 100, timeRange = null) {
    try {
      let query = {};
      
      if (timeRange) {
        const startDate = this.getTimeRangeStart(timeRange);
        query['stats.lastAdventureDate'] = { $gte: startDate };
      }

      let sortField = 'stats.totalPoints';
      if (type === 'streak') {
        sortField = 'stats.streak';
      } else if (type === 'adventures') {
        sortField = 'stats.adventuresCompleted';
      }

      const users = await User.find(query)
        .sort({ [sortField]: -1 })
        .limit(limit)
        .select('name profilePicture stats')
        .lean();

      const leaderboard = users.map((user, index) => ({
        userId: user._id.toString(),
        name: user.name,
        profilePicture: user.profilePicture,
        rank: index + 1,
        points: user.stats?.totalPoints || 0,
        streak: user.stats?.streak || 0,
        adventures: user.stats?.adventuresCompleted || 0,
        badges: (user.stats?.badges || []).length,
        level: this.calculateLevel(user.stats?.totalPoints || 0)
      }));

      return leaderboard;

    } catch (error) {
      logger.error('Failed to get leaderboard:', error);
      throw error;
    }
  }

  calculateLevel(points) {
    // Level formula: level = floor(sqrt(points / 100)) + 1
    return Math.floor(Math.sqrt(points / 100)) + 1;
  }

  getTimeRangeStart(timeRange) {
    const now = new Date();
    const ranges = {
      daily: new Date(now.getTime() - 24 * 60 * 60 * 1000),
      weekly: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      monthly: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
      yearly: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
    };
    return ranges[timeRange] || ranges.monthly;
  }

  async getUserStats(userId) {
    try {
      const user = await User.findById(userId).select('stats friends');
      if (!user) {
        throw new Error('User not found');
      }

      return {
        userId: user._id.toString(),
        totalPoints: user.stats?.totalPoints || 0,
        level: this.calculateLevel(user.stats?.totalPoints || 0),
        completedAdventures: user.stats?.adventuresCompleted || 0,
        currentStreak: user.stats?.streak || 0,
        longestStreak: user.stats?.longestStreak || 0,
        badges: user.stats?.badges || [],
        friendsCount: (user.friends || []).length
      };

    } catch (error) {
      logger.error('Failed to get user stats:', error);
      throw error;
    }
  }
}

module.exports = new GamificationService();

