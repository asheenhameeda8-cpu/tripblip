/** Real-time service for WebSocket notifications and progress tracking */
const logger = require('../utils/logger');

class RealtimeService {
  constructor(io) {
    this.io = io;
  }

  /**
   * Send notification to a user
   */
  sendNotification(userId, notification) {
    try {
      this.io.to(`notifications_${userId}`).emit('notification', {
        ...notification,
        timestamp: new Date().toISOString()
      });
      logger.info(`Notification sent to user ${userId}: ${notification.type}`);
    } catch (error) {
      logger.error('Failed to send notification:', error);
    }
  }

  /**
   * Broadcast adventure progress update
   */
  broadcastAdventureProgress(adventureId, progress) {
    try {
      this.io.to(`adventure_${adventureId}`).emit('progress_updated', {
        adventureId,
        ...progress,
        timestamp: new Date().toISOString()
      });
      logger.debug(`Adventure progress broadcast: ${adventureId}`);
    } catch (error) {
      logger.error('Failed to broadcast progress:', error);
    }
  }

  /**
   * Send adventure completion notification
   */
  notifyAdventureCompleted(userId, adventureId, data) {
    try {
      this.io.to(`user_${userId}`).emit('adventure_completed', {
        adventureId,
        ...data,
        timestamp: new Date().toISOString()
      });
      logger.info(`Adventure completion notified: ${adventureId} for user ${userId}`);
    } catch (error) {
      logger.error('Failed to notify adventure completion:', error);
    }
  }

  /**
   * Send event update notification
   */
  notifyEventUpdate(eventId, update) {
    try {
      this.io.to(`event_${eventId}`).emit('event_updated', {
        eventId,
        update,
        timestamp: new Date().toISOString()
      });
      logger.info(`Event update notified: ${eventId}`);
    } catch (error) {
      logger.error('Failed to notify event update:', error);
    }
  }

  /**
   * Send friend request notification
   */
  notifyFriendRequest(userId, friendId, requestData) {
    try {
      this.io.to(`user_${friendId}`).emit('friend_request', {
        from: userId,
        ...requestData,
        timestamp: new Date().toISOString()
      });
      logger.info(`Friend request sent: ${userId} -> ${friendId}`);
    } catch (error) {
      logger.error('Failed to send friend request notification:', error);
    }
  }

  /**
   * Send leaderboard update
   */
  broadcastLeaderboardUpdate(type, leaderboard) {
    try {
      this.io.emit('leaderboard_updated', {
        type,
        leaderboard,
        timestamp: new Date().toISOString()
      });
      logger.debug(`Leaderboard update broadcast: ${type}`);
    } catch (error) {
      logger.error('Failed to broadcast leaderboard update:', error);
    }
  }

  /**
   * Send achievement/badge notification
   */
  notifyAchievement(userId, achievement) {
    try {
      this.io.to(`user_${userId}`).emit('achievement_earned', {
        ...achievement,
        timestamp: new Date().toISOString()
      });
      logger.info(`Achievement notification sent: ${userId} - ${achievement.badgeId}`);
    } catch (error) {
      logger.error('Failed to send achievement notification:', error);
    }
  }

  /**
   * Send live chat message
   */
  sendChatMessage(roomId, message) {
    try {
      this.io.to(roomId).emit('chat_message', {
        ...message,
        timestamp: new Date().toISOString()
      });
      logger.debug(`Chat message sent to room: ${roomId}`);
    } catch (error) {
      logger.error('Failed to send chat message:', error);
    }
  }
}

module.exports = RealtimeService;

