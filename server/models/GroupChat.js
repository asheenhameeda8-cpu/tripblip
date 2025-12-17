const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    maxlength: 2000
  },
  type: {
    type: String,
    enum: ['text', 'system', 'ai', 'trip_plan', 'trip_update'],
    default: 'text'
  },
  metadata: {
    adventureId: mongoose.Schema.Types.ObjectId,
    tripData: mongoose.Schema.Types.Mixed
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  edited: {
    type: Boolean,
    default: false
  },
  editedAt: Date
}, { _id: true });

const groupChatSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    maxlength: 100,
    trim: true
  },
  description: {
    type: String,
    maxlength: 500
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['admin', 'member'],
      default: 'member'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    lastRead: {
      type: Date,
      default: Date.now
    }
  }],
  messages: [messageSchema],
  activeAdventure: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Adventure'
  },
  aiEnabled: {
    type: Boolean,
    default: true
  },
  aiContext: {
    type: String,
    default: 'You are a helpful AI assistant in a group chat for planning trips. Help users coordinate, suggest activities, and answer questions about their adventure planning.'
  },
  settings: {
    allowMemberInvites: {
      type: Boolean,
      default: true
    },
    public: {
      type: Boolean,
      default: false
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for performance
groupChatSchema.index({ 'members.userId': 1 });
groupChatSchema.index({ createdAt: -1 });
groupChatSchema.index({ activeAdventure: 1 });

// Methods
groupChatSchema.methods.addMember = function(userId, role = 'member') {
  const existingMember = this.members.find(m => m.userId.toString() === userId.toString());
  if (existingMember) {
    return false; // Already a member
  }
  this.members.push({
    userId,
    role,
    joinedAt: new Date(),
    lastRead: new Date()
  });
  return true;
};

groupChatSchema.methods.removeMember = function(userId) {
  this.members = this.members.filter(m => m.userId.toString() !== userId.toString());
};

groupChatSchema.methods.isMember = function(userId) {
  return this.members.some(m => m.userId.toString() === userId.toString());
};

groupChatSchema.methods.isAdmin = function(userId) {
  const member = this.members.find(m => m.userId.toString() === userId.toString());
  return member && member.role === 'admin';
};

groupChatSchema.methods.addMessage = function(userId, content, type = 'text', metadata = {}) {
  const message = {
    userId,
    content,
    type,
    metadata,
    timestamp: new Date()
  };
  this.messages.push(message);
  
  // Keep only last 1000 messages
  if (this.messages.length > 1000) {
    this.messages = this.messages.slice(-1000);
  }
  
  this.updatedAt = new Date();
  return message;
};

module.exports = mongoose.model('GroupChat', groupChatSchema);

