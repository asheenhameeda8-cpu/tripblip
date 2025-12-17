import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { groupChatApi } from '../api/groupChatApi';
import { userApi } from '../api/userApi';
import toast from 'react-hot-toast';
import {
  UserGroupIcon,
  PlusIcon,
  ChatBubbleLeftRightIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

const GroupChats = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [groupChats, setGroupChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newChatName, setNewChatName] = useState('');
  const [newChatDescription, setNewChatDescription] = useState('');
  const [friends, setFriends] = useState([]);
  const [selectedFriends, setSelectedFriends] = useState([]);

  useEffect(() => {
    loadGroupChats();
    loadFriends();
  }, []);

  const loadGroupChats = async () => {
    try {
      setLoading(true);
      const response = await groupChatApi.getGroupChats();
      if (response.success) {
        setGroupChats(response.data || []);
      }
    } catch (error) {
      console.error('Error loading group chats:', error);
      toast.error('Failed to load group chats');
    } finally {
      setLoading(false);
    }
  };

  const loadFriends = async () => {
    try {
      const response = await userApi.getFriends();
      if (response.success) {
        setFriends(response.data || []);
      }
    } catch (error) {
      console.error('Error loading friends:', error);
    }
  };

  const handleCreateGroupChat = async (e) => {
    e.preventDefault();
    if (!newChatName.trim()) {
      toast.error('Please enter a group name');
      return;
    }

    try {
      const memberIds = selectedFriends.map(f => f._id);
      const response = await groupChatApi.createGroupChat({
        name: newChatName,
        description: newChatDescription,
        memberIds,
        aiEnabled: true
      });

      if (response.success) {
        toast.success('Group chat created!');
        setShowCreateModal(false);
        setNewChatName('');
        setNewChatDescription('');
        setSelectedFriends([]);
        navigate(`/group-chats/${response.data._id}`);
      } else {
        toast.error('Failed to create group chat');
      }
    } catch (error) {
      console.error('Error creating group chat:', error);
      toast.error('Failed to create group chat');
    }
  };

  const getUnreadCount = (groupChat) => {
    // Simple implementation - can be enhanced with actual read tracking
    return 0;
  };

  const formatLastMessage = (groupChat) => {
    if (!groupChat.messages || groupChat.messages.length === 0) {
      return 'No messages yet';
    }
    const lastMessage = groupChat.messages[groupChat.messages.length - 1];
    const sender = lastMessage.userId?.name || 'Someone';
    return `${sender}: ${lastMessage.content.substring(0, 50)}${lastMessage.content.length > 50 ? '...' : ''}`;
  };

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-3" style={{ maxWidth: '1200px' }}>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h1 className="gradient-text mb-0" style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>Group Chats</h1>
        <button
          className="btn-modern btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          <PlusIcon style={{ width: '18px', height: '18px', marginRight: '6px' }} />
          Create Group Chat
        </button>
      </div>

      {groupChats.length === 0 ? (
        <div className="card-modern text-center py-4">
          <UserGroupIcon style={{ width: '48px', height: '48px', margin: '0 auto 1rem', opacity: 0.5 }} />
          <h3 className="mb-2" style={{ fontSize: '1.25rem' }}>No group chats yet</h3>
          <p className="text-gray-300 mb-3" style={{ fontSize: '0.95rem' }}>
            Create a group chat to plan trips with friends and use the AI assistant!
          </p>
          <button
            className="btn-modern btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            <PlusIcon style={{ width: '18px', height: '18px', marginRight: '6px' }} />
            Create Your First Group Chat
          </button>
        </div>
      ) : (
        <div className="row g-3">
          {groupChats.map((groupChat) => (
            <motion.div
              key={groupChat._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="col-md-6 col-lg-4"
            >
              <Link
                to={`/group-chats/${groupChat._id}`}
                className="card-modern lift text-decoration-none"
                style={{ display: 'block', height: '100%' }}
              >
                <div className="d-flex align-items-start justify-content-between mb-3">
                  <div className="d-flex align-items-center gap-2">
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold"
                      style={{
                        width: '48px',
                        height: '48px',
                        background: 'linear-gradient(to right, #8b5cf6, #ec4899)'
                      }}
                    >
                      <UserGroupIcon style={{ width: '24px', height: '24px' }} />
                    </div>
                    <div>
                      <h3 className="gradient-text mb-0" style={{ fontSize: '1.1rem' }}>{groupChat.name}</h3>
                      <div className="small text-gray-400" style={{ fontSize: '0.85rem' }}>
                        {groupChat.members?.length || 0} members
                      </div>
                    </div>
                  </div>
                  {groupChat.aiEnabled && (
                    <div className="badge bg-purple-500/20 text-purple-200 border border-purple-500/30" style={{ fontSize: '0.75rem', padding: '4px 8px' }}>
                      <SparklesIcon style={{ width: '12px', height: '12px', marginRight: '4px' }} />
                      AI
                    </div>
                  )}
                </div>
                {groupChat.description && (
                  <p className="text-gray-300 small mb-2" style={{ fontSize: '0.85rem', lineHeight: '1.5' }}>{groupChat.description}</p>
                )}
                <div className="d-flex align-items-center justify-content-between">
                  <div className="small text-gray-400" style={{ fontSize: '0.8rem', lineHeight: '1.4' }}>
                    {formatLastMessage(groupChat)}
                  </div>
                  {getUnreadCount(groupChat) > 0 && (
                    <span className="badge bg-primary rounded-pill" style={{ fontSize: '0.7rem', padding: '2px 6px' }}>
                      {getUnreadCount(groupChat)}
                    </span>
                  )}
                </div>
                {groupChat.activeAdventure && (
                  <div className="mt-2 pt-2 border-top border-white/10">
                    <div className="d-flex align-items-center gap-2 small text-purple-300" style={{ fontSize: '0.8rem' }}>
                      <SparklesIcon style={{ width: '14px', height: '14px' }} />
                      Active trip: {groupChat.activeAdventure.name || 'Linked Adventure'}
                    </div>
                  </div>
                )}
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{ background: 'rgba(0, 0, 0, 0.8)', zIndex: 1000 }}
          onClick={() => setShowCreateModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="card-modern"
            style={{ maxWidth: '500px', width: '90%' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-4">Create Group Chat</h3>
            <form onSubmit={handleCreateGroupChat}>
              <div className="mb-3">
                <label className="form-label">Group Name *</label>
                <input
                  type="text"
                  className="input-modern"
                  value={newChatName}
                  onChange={(e) => setNewChatName(e.target.value)}
                  placeholder="e.g., Weekend Adventure Squad"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Description (optional)</label>
                <textarea
                  className="input-modern"
                  value={newChatDescription}
                  onChange={(e) => setNewChatDescription(e.target.value)}
                  placeholder="What's this group for?"
                  rows="3"
                />
              </div>
              <div className="mb-4">
                <label className="form-label">Add Friends (optional)</label>
                <div className="border rounded p-3" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                  {friends.length === 0 ? (
                    <p className="text-gray-400 small mb-0">No friends to add</p>
                  ) : (
                    friends.map((friend) => (
                      <div
                        key={friend._id}
                        className="d-flex align-items-center justify-content-between p-2 mb-2 rounded"
                        style={{
                          background: selectedFriends.some(sf => sf._id === friend._id)
                            ? 'rgba(139, 92, 246, 0.2)'
                            : 'rgba(255, 255, 255, 0.05)',
                          cursor: 'pointer'
                        }}
                        onClick={() => {
                          setSelectedFriends(prev =>
                            prev.some(sf => sf._id === friend._id)
                              ? prev.filter(sf => sf._id !== friend._id)
                              : [...prev, friend]
                          );
                        }}
                      >
                        <div className="d-flex align-items-center gap-2">
                          <div
                            className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold"
                            style={{
                              width: '32px',
                              height: '32px',
                              background: 'linear-gradient(to right, #8b5cf6, #ec4899)'
                            }}
                          >
                            {friend.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="fw-semibold">{friend.name}</div>
                            <div className="small text-gray-400">{friend.email}</div>
                          </div>
                        </div>
                        {selectedFriends.some(sf => sf._id === friend._id) && (
                          <div className="text-primary">✓</div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="d-flex gap-2">
                <button type="submit" className="btn-modern btn-primary flex-grow-1">
                  Create Group Chat
                </button>
                <button
                  type="button"
                  className="btn-modern btn-glass"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default GroupChats;

