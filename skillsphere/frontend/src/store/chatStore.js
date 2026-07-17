import { create } from 'zustand';
import { chatAPI } from '../api/index';

export const useChatStore = create((set, get) => ({
  conversations: [],
  activeConversation: null,
  messages: [],
  isLoadingMessages: false,
  typingUsers: {},

  fetchConversations: async () => {
    const { data } = await chatAPI.getConversations();
    set({ conversations: data.data });
  },

  setActiveConversation: (conv) => set({ activeConversation: conv, messages: [] }),

  fetchMessages: async (conversationId) => {
    set({ isLoadingMessages: true });
    try {
      const { data } = await chatAPI.getMessages(conversationId);
      set({ messages: data.data });
    } finally { set({ isLoadingMessages: false }); }
  },

  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message],
    conversations: state.conversations.map(c =>
      c._id === message.conversation ? { ...c, lastMessage: message, lastMessageAt: message.createdAt } : c
    ),
  })),

  setTyping: (userId, isTyping) => set((state) => ({
    typingUsers: isTyping
      ? { ...state.typingUsers, [userId]: true }
      : Object.fromEntries(Object.entries(state.typingUsers).filter(([k]) => k !== userId)),
  })),
}));
