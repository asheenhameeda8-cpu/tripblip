const express = require('express');
const Joi = require('joi');
const GroupChat = require('../models/GroupChat');
const User = require('../models/User');
const Adventure = require('../models/Adventure');
const agentService = require('../services/agentService');
const logger = require('../utils/logger');
const authenticateJWT = require('../middleware/authenticateJWT');

const router = express.Router();

// Validation schemas
const createGroupChatSchema = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  description: Joi.string().max(500).optional(),
  memberIds: Joi.array().items(Joi.string()).optional(),
  aiEnabled: Joi.boolean().default(true)
});

const sendMessageSchema = Joi.object({
  content: Joi.string().min(1).max(2000).required(),
  type: Joi.string().valid('text', 'system', 'ai', 'trip_plan', 'trip_update').default('text'),
  metadata: Joi.object().optional()
});

const updateGroupChatSchema = Joi.object({
  name: Joi.string().min(1).max(100).optional(),
  description: Joi.string().max(500).optional(),
  aiEnabled: Joi.boolean().optional(),
  aiContext: Joi.string().max(1000).optional()
});

// Create a new group chat
router.post('/', authenticateJWT, async (req, res) => {
  try {
    const { error, value } = createGroupChatSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    const { name, description, memberIds = [], aiEnabled } = value;
    const userId = req.user.userId;

    // Create group chat
    const groupChat = new GroupChat({
      name,
      description,
      createdBy: userId,
      aiEnabled: aiEnabled !== false,
      members: [
        {
          userId,
          role: 'admin',
          joinedAt: new Date(),
          lastRead: new Date()
        }
      ]
    });

    // Add other members if provided
    if (memberIds.length > 0) {
      for (const memberId of memberIds) {
        if (memberId !== userId) {
          groupChat.addMember(memberId);
        }
      }
    }

    await groupChat.save();

    // Populate member details
    await groupChat.populate('members.userId', 'name email');
    await groupChat.populate('createdBy', 'name email');

    logger.info(`Group chat created: ${groupChat._id} by user ${userId}`);

    res.status(201).json({
      success: true,
      data: groupChat
    });
  } catch (error) {
    logger.error('Error creating group chat:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create group chat'
    });
  }
});

// Get all group chats for a user
router.get('/', authenticateJWT, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const groupChats = await GroupChat.find({
      'members.userId': userId
    })
    .populate('members.userId', 'name email')
    .populate('createdBy', 'name email')
    .populate('activeAdventure')
    .sort({ updatedAt: -1 })
    .limit(50);

    res.json({
      success: true,
      data: groupChats
    });
  } catch (error) {
    logger.error('Error fetching group chats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch group chats'
    });
  }
});

// Get a specific group chat
router.get('/:id', authenticateJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const groupChat = await GroupChat.findById(id)
      .populate('members.userId', 'name email')
      .populate('createdBy', 'name email')
      .populate('activeAdventure')
      .populate('messages.userId', 'name email');

    if (!groupChat) {
      return res.status(404).json({
        success: false,
        message: 'Group chat not found'
      });
    }

    if (!groupChat.isMember(userId)) {
      return res.status(403).json({
        success: false,
        message: 'You are not a member of this group chat'
      });
    }

    // Update last read timestamp
    const member = groupChat.members.find(m => m.userId.toString() === userId);
    if (member) {
      member.lastRead = new Date();
      await groupChat.save();
    }

    res.json({
      success: true,
      data: groupChat
    });
  } catch (error) {
    logger.error('Error fetching group chat:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch group chat'
    });
  }
});

// Send a message to group chat
router.post('/:id/messages', authenticateJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { error, value } = sendMessageSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    const { content, type, metadata } = value;

    const groupChat = await GroupChat.findById(id);
    if (!groupChat) {
      return res.status(404).json({
        success: false,
        message: 'Group chat not found'
      });
    }

    if (!groupChat.isMember(userId)) {
      return res.status(403).json({
        success: false,
        message: 'You are not a member of this group chat'
      });
    }

    // Add user message
    const message = groupChat.addMessage(userId, content, type, metadata);
    await groupChat.save();

    // Populate message with user info
    await groupChat.populate('messages.userId', 'name email');
    const populatedMessage = groupChat.messages[groupChat.messages.length - 1];

    // Index message in hex-core RAG pipeline (async, don't wait)
    if (type === 'text') {
      const hexCoreUrl = process.env.HEX_CORE_URL || 'http://localhost:8000';
      const hexCoreApiKey = process.env.PYAGENT_API_KEY;
      
      // Fire and forget - don't block on indexing
      (async () => {
        try {
          const axios = require('axios');
          await axios.post(
            `${hexCoreUrl}/api/group-chat/assistant/index`,
            {
              group_chat_id: id.toString(),
              user_id: userId.toString(),
              message: content,
              message_type: type,
              metadata: metadata || {}
            },
            {
              headers: {
                'x-api-key': hexCoreApiKey,
                'Content-Type': 'application/json'
              },
              timeout: 5000
            }
          );
        } catch (indexError) {
          // Log but don't fail the request
          logger.warn('Failed to index message in hex-core', { error: indexError.message });
        }
      })();
    }

    // Emit real-time event to all group chat members (pulled from DB)
    const io = req.io;
    if (io) {
      io.to(`groupchat_${id}`).emit('new_group_message', {
        groupId: id,
        message: {
          _id: populatedMessage._id,
          userId: {
            _id: populatedMessage.userId._id,
            name: populatedMessage.userId.name,
            email: populatedMessage.userId.email
          },
          content: populatedMessage.content,
          type: populatedMessage.type,
          metadata: populatedMessage.metadata,
          timestamp: populatedMessage.timestamp,
          edited: populatedMessage.edited,
          editedAt: populatedMessage.editedAt
        },
        timestamp: new Date().toISOString()
      });
    }

    // If AI is enabled and it's a regular text message, get AI response from hex-core
    let aiResponse = null;
    if (groupChat.aiEnabled && type === 'text') {
      try {
        const hexCoreUrl = process.env.HEX_CORE_URL || 'http://localhost:8000';
        const hexCoreApiKey = process.env.PYAGENT_API_KEY;
        
        // Get recent messages for context
        const recentMessages = groupChat.messages.slice(-10).map(m => ({
          role: m.userId.toString() === userId ? 'user' : 'assistant',
          content: m.content
        }));

        // Call hex-core AI assistant
        const axios = require('axios');
        const aiResult = await axios.post(
          `${hexCoreUrl}/api/group-chat/assistant/message`,
          {
            group_chat_id: id.toString(),
            user_id: userId.toString(),
            message: content,
            context: recentMessages
          },
          {
            headers: {
              'x-api-key': hexCoreApiKey,
              'Content-Type': 'application/json'
            },
            timeout: 30000
          }
        );

        if (aiResult.data && aiResult.data.success && aiResult.data.message) {
          // Add AI message to chat
          const aiMessage = groupChat.addMessage(
            userId, // Using userId for now, could be a system user
            aiResult.data.message,
            'ai',
            { source: 'hex-core' }
          );
          await groupChat.save();
          
          await groupChat.populate('messages.userId', 'name email');
          aiResponse = groupChat.messages[groupChat.messages.length - 1];

          // Emit real-time event for AI response (pulled from DB)
          if (io) {
            io.to(`groupchat_${id}`).emit('new_group_message', {
              groupId: id,
              message: {
                _id: aiResponse._id,
                userId: {
                  _id: aiResponse.userId._id,
                  name: aiResponse.userId.name,
                  email: aiResponse.userId.email
                },
                content: aiResponse.content,
                type: aiResponse.type,
                metadata: aiResponse.metadata,
                timestamp: aiResponse.timestamp,
                edited: aiResponse.edited,
                editedAt: aiResponse.editedAt
              },
              timestamp: new Date().toISOString()
            });
          }
        }
      } catch (aiError) {
        logger.warn('AI response from hex-core failed:', { error: aiError.message });
        // Don't fail the request if AI fails
      }
    }

    res.json({
      success: true,
      data: {
        message: populatedMessage,
        aiResponse
      }
    });
  } catch (error) {
    logger.error('Error sending message:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message'
    });
  }
});

// Add members to group chat
router.post('/:id/members', authenticateJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { memberIds } = req.body;

    if (!Array.isArray(memberIds) || memberIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'memberIds must be a non-empty array'
      });
    }

    const groupChat = await GroupChat.findById(id);
    if (!groupChat) {
      return res.status(404).json({
        success: false,
        message: 'Group chat not found'
      });
    }

    if (!groupChat.isAdmin(userId)) {
      return res.status(403).json({
        success: false,
        message: 'Only admins can add members'
      });
    }

    const addedMembers = [];
    for (const memberId of memberIds) {
      if (groupChat.addMember(memberId)) {
        addedMembers.push(memberId);
        // Add system message
        const user = await User.findById(memberId);
        if (user) {
          groupChat.addMessage(
            userId,
            `${user.name} joined the group`,
            'system'
          );
        }
      }
    }

    await groupChat.save();
    await groupChat.populate('members.userId', 'name email');

    res.json({
      success: true,
      data: {
        addedMembers,
        groupChat
      }
    });
  } catch (error) {
    logger.error('Error adding members:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add members'
    });
  }
});

// Remove member from group chat
router.delete('/:id/members/:memberId', authenticateJWT, async (req, res) => {
  try {
    const { id, memberId } = req.params;
    const userId = req.user.userId;

    const groupChat = await GroupChat.findById(id);
    if (!groupChat) {
      return res.status(404).json({
        success: false,
        message: 'Group chat not found'
      });
    }

    // Can remove self or admin can remove others
    if (memberId !== userId && !groupChat.isAdmin(userId)) {
      return res.status(403).json({
        success: false,
        message: 'Only admins can remove other members'
      });
    }

    const user = await User.findById(memberId);
    groupChat.removeMember(memberId);
    
    if (user) {
      groupChat.addMessage(
        userId,
        `${user.name} left the group`,
        'system'
      );
    }

    await groupChat.save();

    res.json({
      success: true,
      message: 'Member removed successfully'
    });
  } catch (error) {
    logger.error('Error removing member:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove member'
    });
  }
});

// Link adventure to group chat
router.post('/:id/adventure/:adventureId', authenticateJWT, async (req, res) => {
  try {
    const { id, adventureId } = req.params;
    const userId = req.user.userId;

    const groupChat = await GroupChat.findById(id);
    if (!groupChat) {
      return res.status(404).json({
        success: false,
        message: 'Group chat not found'
      });
    }

    if (!groupChat.isMember(userId)) {
      return res.status(403).json({
        success: false,
        message: 'You are not a member of this group chat'
      });
    }

    const adventure = await Adventure.findById(adventureId);
    if (!adventure) {
      return res.status(404).json({
        success: false,
        message: 'Adventure not found'
      });
    }

    groupChat.activeAdventure = adventureId;
    groupChat.addMessage(
      userId,
      `Adventure "${adventure.name}" linked to this chat`,
      'trip_plan',
      { adventureId }
    );
    await groupChat.save();

    await groupChat.populate('activeAdventure');

    res.json({
      success: true,
      data: groupChat
    });
  } catch (error) {
    logger.error('Error linking adventure:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to link adventure'
    });
  }
});

// Update group chat settings
router.put('/:id', authenticateJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { error, value } = updateGroupChatSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    const groupChat = await GroupChat.findById(id);
    if (!groupChat) {
      return res.status(404).json({
        success: false,
        message: 'Group chat not found'
      });
    }

    if (!groupChat.isAdmin(userId)) {
      return res.status(403).json({
        success: false,
        message: 'Only admins can update group chat settings'
      });
    }

    Object.assign(groupChat, value);
    await groupChat.save();

    await groupChat.populate('members.userId', 'name email');
    await groupChat.populate('activeAdventure');

    res.json({
      success: true,
      data: groupChat
    });
  } catch (error) {
    logger.error('Error updating group chat:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update group chat'
    });
  }
});

// Delete group chat
router.delete('/:id', authenticateJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const groupChat = await GroupChat.findById(id);
    if (!groupChat) {
      return res.status(404).json({
        success: false,
        message: 'Group chat not found'
      });
    }

    if (groupChat.createdBy.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only the creator can delete the group chat'
      });
    }

    await GroupChat.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Group chat deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting group chat:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete group chat'
    });
  }
});

module.exports = router;

