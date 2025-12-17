import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useAdventure } from '../contexts/AdventureContext';
import { groupChatApi } from '../api/groupChatApi';
import { userApi } from '../api/userApi';
import toast from 'react-hot-toast';
import {
  UserGroupIcon,
  PlusIcon,
  PaperAirplaneIcon,
  SparklesIcon,
  MapPinIcon,
  UserPlusIcon,
  Cog6ToothIcon,
  TrashIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const GroupChat = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, connected } = useSocket();
  const { generateAdventure, adventureHistory } = useAdventure();
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const [groupChat, setGroupChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showAddMembers, setShowAddMembers] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [friends, setFriends] = useState([]);
  const [selectedFriends, setSelectedFriends] = useState([]);
  const [showTripPlanner, setShowTripPlanner] = useState(false);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load group chat data
  useEffect(() => {
    if (id) {
      loadGroupChat();
    }
  }, [id]);

  // Join Socket.IO room for real-time updates
  useEffect(() => {
    if (socket && connected && id) {
      socket.emit('join_group_chat', id);
      
      socket.on('new_group_message', (data) => {
        if (data.groupId === id && data.message) {
          // Handle both old format (data.message as string) and new format (data.message as object)
          const messageData = typeof data.message === 'string' 
            ? {
                _id: Date.now().toString(),
                userId: data.userId,
                content: data.message,
                type: data.type || 'text',
                metadata: data.metadata,
                timestamp: data.timestamp
              }
            : {
                _id: data.message._id || Date.now().toString(),
                userId: data.message.userId || data.userId,
                content: data.message.content,
                type: data.message.type || data.type || 'text',
                metadata: data.message.metadata || data.metadata,
                timestamp: data.message.timestamp || data.timestamp,
                edited: data.message.edited,
                editedAt: data.message.editedAt
              };
          
          // Check if message already exists to avoid duplicates
          setMessages(prev => {
            const exists = prev.some(m => m._id === messageData._id);
            if (exists) return prev;
            return [...prev, messageData];
          });
        }
      });

      return () => {
        socket.emit('leave_group_chat', id);
        socket.off('new_group_message');
      };
    }
  }, [socket, connected, id]);

  const loadGroupChat = async () => {
    try {
      setLoading(true);
      const response = await groupChatApi.getGroupChat(id);
      if (response.success) {
        setGroupChat(response.data);
        setMessages(response.data.messages || []);
      } else {
        toast.error('Failed to load group chat');
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Error loading group chat:', error);
      toast.error('Failed to load group chat');
      navigate('/dashboard');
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

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const content = input.trim();
    setInput('');
    setSending(true);

    try {
      const response = await groupChatApi.sendMessage(id, content);
      if (response.success) {
        // Messages will be added via Socket.IO real-time events
        // Don't add them here to avoid duplicates
        
        // AI response will also come via Socket.IO
        // The backend handles emitting both user and AI messages
      } else {
        toast.error('Failed to send message');
        setInput(content); // Restore input on error
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
      setInput(content);
    } finally {
      setSending(false);
    }
  };

  const handleAddMembers = async () => {
    if (selectedFriends.length === 0) {
      toast.error('Please select friends to add');
      return;
    }

    try {
      const memberIds = selectedFriends.map(f => f._id);
      const response = await groupChatApi.addMembers(id, memberIds);
      if (response.success) {
        toast.success('Members added successfully');
        setShowAddMembers(false);
        setSelectedFriends([]);
        loadGroupChat();
      } else {
        toast.error('Failed to add members');
      }
    } catch (error) {
      console.error('Error adding members:', error);
      toast.error('Failed to add members');
    }
  };

  const handleLinkAdventure = async (adventureId) => {
    try {
      const response = await groupChatApi.linkAdventure(id, adventureId);
      if (response.success) {
        toast.success('Adventure linked to chat');
        loadGroupChat();
      } else {
        toast.error('Failed to link adventure');
      }
    } catch (error) {
      console.error('Error linking adventure:', error);
      toast.error('Failed to link adventure');
    }
  };

  const handleGenerateTrip = async (tripData) => {
    try {
      const result = await generateAdventure(tripData);
      if (result.success && result.adventure) {
        await handleLinkAdventure(result.adventure._id);
        setShowTripPlanner(false);
        toast.success('Trip generated and linked to chat!');
      }
    } catch (error) {
      console.error('Error generating trip:', error);
      toast.error('Failed to generate trip');
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  const getMessageSender = (message) => {
    if (message.type === 'system') return { name: 'System', email: '' };
    if (message.type === 'ai') return { name: 'AI Assistant', email: '' };
    if (message.userId && typeof message.userId === 'object') {
      return message.userId;
    }
    const member = groupChat?.members?.find(m => m.userId._id === message.userId || m.userId === message.userId);
    return member?.userId || { name: 'Unknown', email: '' };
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

  if (!groupChat) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <p>Group chat not found</p>
          <Link to="/dashboard" className="btn-modern btn-primary">Go to Dashboard</Link>
        </div>
      </div>
    );
  }

  const isAdmin = groupChat.members?.find(m => 
    (m.userId._id || m.userId) === user._id
  )?.role === 'admin';

  return (
    <div className="container py-3" style={{ maxWidth: '1200px' }}>
      {/* Header */}
      <div className="card-modern mb-3" style={{ padding: '1rem 1.5rem' }}>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <h1 className="gradient-text mb-1" style={{ fontSize: 'clamp(1.25rem, 3vw, 1.75rem)' }}>{groupChat.name}</h1>
            {groupChat.description && (
              <p className="text-gray-300 mb-0" style={{ fontSize: '0.9rem' }}>{groupChat.description}</p>
            )}
            <div className="d-flex align-items-center gap-3 mt-2 flex-wrap">
              <span className="d-flex align-items-center gap-1" style={{ color: '#9ca3af', fontSize: '0.85rem' }}>
                <UserGroupIcon style={{ width: '16px', height: '16px' }} />
                {groupChat.members?.length || 0} members
              </span>
              {groupChat.activeAdventure && (
                <Link
                  to={`/adventure/${groupChat.activeAdventure._id || groupChat.activeAdventure}`}
                  className="d-flex align-items-center gap-1 btn-modern btn-glass"
                  style={{ fontSize: '0.85rem', padding: '6px 12px' }}
                >
                  <MapPinIcon style={{ width: '14px', height: '14px' }} />
                  View Trip
                </Link>
              )}
            </div>
          </div>
          <div className="d-flex gap-2">
            {isAdmin && (
              <>
                <button
                  className="btn-modern btn-glass"
                  onClick={() => {
                    setShowAddMembers(true);
                    loadFriends();
                  }}
                  title="Add Members"
                  style={{ padding: '8px' }}
                >
                  <UserPlusIcon style={{ width: '18px', height: '18px' }} />
                </button>
                <button
                  className="btn-modern btn-glass"
                  onClick={() => setShowSettings(true)}
                  title="Settings"
                  style={{ padding: '8px' }}
                >
                  <Cog6ToothIcon style={{ width: '18px', height: '18px' }} />
                </button>
              </>
            )}
            <button
              className="btn-modern btn-glass"
              onClick={() => setShowTripPlanner(true)}
              title="Plan Trip"
              style={{ padding: '8px' }}
            >
              <SparklesIcon style={{ width: '18px', height: '18px' }} />
            </button>
          </div>
        </div>
      </div>

      <div className="row g-3">
        {/* Chat Messages */}
        <div className="col-lg-8">
          <div className="card-modern" style={{ height: '550px', display: 'flex', flexDirection: 'column' }}>
            <div
              className="flex-grow-1 overflow-auto p-3"
              style={{ maxHeight: '450px', minHeight: '350px' }}
            >
              {messages.length === 0 ? (
                <div className="text-center text-gray-400 py-5">
                  <p>No messages yet. Start the conversation!</p>
                  {groupChat.aiEnabled && (
                    <p className="small mt-2">AI Assistant is enabled and ready to help plan your trip.</p>
                  )}
                </div>
              ) : (
                messages.map((message, idx) => {
                  const sender = getMessageSender(message);
                  const isOwnMessage = (message.userId._id || message.userId) === user._id;
                  const isAI = message.type === 'ai';
                  const isSystem = message.type === 'system';

                  return (
                    <motion.div
                      key={message._id || idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`mb-3 ${isOwnMessage ? 'text-end' : 'text-start'}`}
                    >
                      <div
                        className={`d-inline-block p-2 rounded-3 text-wrap ${
                          isSystem
                            ? 'bg-gray-700 text-gray-300'
                            : isAI
                            ? 'bg-purple-500/20 text-purple-200 border border-purple-500/30'
                            : isOwnMessage
                            ? 'bg-primary text-white'
                            : 'bg-gray-700 text-white'
                        }`}
                        style={{ maxWidth: '75%', wordWrap: 'break-word', overflowWrap: 'break-word' }}
                      >
                        {!isSystem && !isOwnMessage && (
                          <div className="small mb-1 fw-bold" style={{ fontSize: '0.8rem' }}>
                            {sender.name}
                            {isAI && ' 🤖'}
                          </div>
                        )}
                        <div style={{ fontSize: '0.95rem', lineHeight: '1.5', wordBreak: 'break-word' }}>{message.content}</div>
                        <div className="small mt-1 opacity-75" style={{ fontSize: '0.75rem' }}>
                          {formatTime(message.timestamp)}
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={sendMessage} className="p-3 border-top border-white/10">
              <div className="d-flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  className="input-modern flex-grow-1"
                  placeholder="Type a message..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={sending}
                />
                <button
                  type="submit"
                  className="btn-modern btn-primary"
                  disabled={sending || !input.trim()}
                >
                  <PaperAirplaneIcon style={{ width: '20px', height: '20px' }} />
                </button>
              </div>
              {groupChat.aiEnabled && (
                <div className="small text-gray-400 mt-2">
                  💡 AI Assistant is active - ask questions about trip planning!
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="col-lg-4">
          {/* Members List */}
          <div className="card-modern mb-3" style={{ padding: '1rem' }}>
            <h3 className="gradient-text mb-2" style={{ fontSize: '1.1rem' }}>Members</h3>
            <div className="space-y-2">
              {groupChat.members?.map((member) => {
                const memberUser = member.userId;
                const isMemberAdmin = member.role === 'admin';
                const isCurrentUser = (memberUser._id || memberUser) === user._id;
                return (
                  <div
                    key={memberUser._id || memberUser}
                    className="d-flex align-items-center justify-content-between p-2 rounded"
                    style={{ background: isCurrentUser ? 'rgba(139, 92, 246, 0.1)' : 'transparent' }}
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
                        {(memberUser.name || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="fw-semibold">
                          {memberUser.name || 'Unknown'}
                          {isMemberAdmin && ' 👑'}
                        </div>
                        <div className="small text-gray-400">{memberUser.email}</div>
                      </div>
                    </div>
                    {isAdmin && !isCurrentUser && (
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={async () => {
                          if (window.confirm('Remove this member?')) {
                            try {
                              await groupChatApi.removeMember(id, memberUser._id || memberUser);
                              toast.success('Member removed');
                              loadGroupChat();
                            } catch (error) {
                              toast.error('Failed to remove member');
                            }
                          }
                        }}
                      >
                        <TrashIcon style={{ width: '16px', height: '16px' }} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Adventure History */}
          {adventureHistory && adventureHistory.length > 0 && (
            <div className="card-modern" style={{ padding: '1rem' }}>
              <h3 className="gradient-text mb-2" style={{ fontSize: '1.1rem' }}>Link Adventure</h3>
              <div className="space-y-2">
                {adventureHistory.slice(0, 5).map((adventure) => (
                  <button
                    key={adventure._id}
                    className="btn-modern btn-glass w-100 text-start"
                    onClick={() => handleLinkAdventure(adventure._id)}
                  >
                    <div className="fw-semibold">{adventure.name}</div>
                    <div className="small text-gray-400">
                      {new Date(adventure.createdAt).toLocaleDateString()}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Members Modal */}
      <AnimatePresence>
        {showAddMembers && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
            style={{ background: 'rgba(0, 0, 0, 0.8)', zIndex: 1000 }}
            onClick={() => setShowAddMembers(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="card-modern"
              style={{ maxWidth: '500px', width: '90%' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h3>Add Members</h3>
                <button
                  className="btn btn-sm btn-ghost"
                  onClick={() => setShowAddMembers(false)}
                >
                  <XMarkIcon style={{ width: '24px', height: '24px' }} />
                </button>
              </div>
              <div className="mb-3">
                {friends
                  .filter(f => !groupChat.members.some(m => (m.userId._id || m.userId) === f._id))
                  .map((friend) => (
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
                  ))}
              </div>
              <div className="d-flex gap-2">
                <button
                  className="btn-modern btn-primary flex-grow-1"
                  onClick={handleAddMembers}
                  disabled={selectedFriends.length === 0}
                >
                  Add {selectedFriends.length} Member{selectedFriends.length !== 1 ? 's' : ''}
                </button>
                <button
                  className="btn-modern btn-glass"
                  onClick={() => setShowAddMembers(false)}
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trip Planner Modal - Simplified version, can be expanded */}
      <AnimatePresence>
        {showTripPlanner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
            style={{ background: 'rgba(0, 0, 0, 0.8)', zIndex: 1000 }}
            onClick={() => setShowTripPlanner(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="card-modern"
              style={{ maxWidth: '600px', width: '90%' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h3>Plan Trip for Group</h3>
                <button
                  className="btn btn-sm btn-ghost"
                  onClick={() => setShowTripPlanner(false)}
                >
                  <XMarkIcon style={{ width: '24px', height: '24px' }} />
                </button>
              </div>
              <p className="text-gray-300 mb-4">
                Generate a trip plan that will be shared with all group members. You can customize it after generation.
              </p>
              <Link
                to="/adventure/generate"
                className="btn-modern btn-primary w-100"
                onClick={() => setShowTripPlanner(false)}
              >
                <SparklesIcon style={{ width: '20px', height: '20px', marginRight: '8px' }} />
                Go to Trip Planner
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GroupChat;

