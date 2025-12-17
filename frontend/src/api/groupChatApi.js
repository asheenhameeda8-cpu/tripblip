import api from './axiosInstance';

export const groupChatApi = {
  // Create a new group chat
  createGroupChat: async (data) => {
    const res = await api.post('/group-chats', data);
    return res.data;
  },

  // Get all group chats for the current user
  getGroupChats: async () => {
    const res = await api.get('/group-chats');
    return res.data;
  },

  // Get a specific group chat
  getGroupChat: async (id) => {
    const res = await api.get(`/group-chats/${id}`);
    return res.data;
  },

  // Send a message to group chat
  sendMessage: async (groupId, content, type = 'text', metadata = {}) => {
    const res = await api.post(`/group-chats/${groupId}/messages`, {
      content,
      type,
      metadata
    });
    return res.data;
  },

  // Add members to group chat
  addMembers: async (groupId, memberIds) => {
    const res = await api.post(`/group-chats/${groupId}/members`, {
      memberIds
    });
    return res.data;
  },

  // Remove member from group chat
  removeMember: async (groupId, memberId) => {
    const res = await api.delete(`/group-chats/${groupId}/members/${memberId}`);
    return res.data;
  },

  // Link adventure to group chat
  linkAdventure: async (groupId, adventureId) => {
    const res = await api.post(`/group-chats/${groupId}/adventure/${adventureId}`);
    return res.data;
  },

  // Update group chat settings
  updateGroupChat: async (groupId, data) => {
    const res = await api.put(`/group-chats/${groupId}`, data);
    return res.data;
  },

  // Delete group chat
  deleteGroupChat: async (groupId) => {
    const res = await api.delete(`/group-chats/${groupId}`);
    return res.data;
  }
};

