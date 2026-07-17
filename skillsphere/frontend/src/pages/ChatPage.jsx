import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, Paperclip, Search, MoreVertical, Phone, Video, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { chatAPI } from '../api/index';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import { getSocket } from '../hooks/useSocket';
import { UserAvatar } from '../components/ui/avatar';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { timeAgo, formatDate } from '../utils/helpers';

export default function ChatPage() {
  const { user } = useAuthStore();
  const { conversations, activeConversation, messages, isLoadingMessages,
    fetchConversations, setActiveConversation, fetchMessages, addMessage, typingUsers } = useChatStore();
  const [searchParams] = useSearchParams();
  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => { fetchConversations(); }, []);

  useEffect(() => {
    if (activeConversation) {
      fetchMessages(activeConversation._id);
      const socket = getSocket();
      socket?.emit('conversation:join', activeConversation._id);
    }
  }, [activeConversation?._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getOtherParticipant = (conv) =>
    conv.participants?.find(p => p._id !== user?._id);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!messageText.trim() && !fileInputRef.current?.files?.[0]) return;
    setSending(true);
    try {
      const socket = getSocket();
      if (socket && messageText.trim()) {
        socket.emit('message:send', { conversationId: activeConversation._id, content: messageText.trim() });
      } else {
        const fd = new FormData();
        if (messageText.trim()) fd.append('content', messageText.trim());
        if (fileInputRef.current?.files?.[0]) fd.append('file', fileInputRef.current.files[0]);
        const { data } = await chatAPI.sendMessage(activeConversation._id, fd);
        addMessage(data.data);
      }
      setMessageText('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch {} finally { setSending(false); }
  };

  const handleTyping = () => {
    const socket = getSocket();
    socket?.emit('typing:start', { conversationId: activeConversation?._id });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket?.emit('typing:stop', { conversationId: activeConversation?._id });
    }, 2000);
  };

  const filteredConvs = conversations.filter(c => {
    const other = getOtherParticipant(c);
    return !searchQuery || other?.name?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const activeTypingUsers = Object.keys(typingUsers).filter(id => id !== user?._id);

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-background">
      {/* Conversations list */}
      <div className="w-80 border-r flex flex-col shrink-0">
        <div className="p-4 border-b">
          <h2 className="font-bold text-lg mb-3">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search conversations..." className="pl-9" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredConvs.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">No conversations yet</div>
          ) : filteredConvs.map(conv => {
            const other = getOtherParticipant(conv);
            const isActive = activeConversation?._id === conv._id;
            const unread = conv.unreadCount?.get?.(user?._id) || 0;
            return (
              <button key={conv._id} onClick={() => setActiveConversation(conv)}
                className={`w-full flex items-center gap-3 p-4 hover:bg-accent transition-colors text-left ${isActive ? 'bg-primary/5 border-r-2 border-primary' : ''}`}>
                <div className="relative">
                  <UserAvatar user={other} size="md" />
                  {other?.isOnline && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-background rounded-full" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm">{other?.name}</p>
                    {conv.lastMessageAt && <p className="text-xs text-muted-foreground">{timeAgo(conv.lastMessageAt)}</p>}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {conv.lastMessage?.content || 'Start a conversation'}
                  </p>
                </div>
                {unread > 0 && <span className="w-5 h-5 bg-primary text-white rounded-full text-xs flex items-center justify-center">{unread}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat window */}
      {activeConversation ? (
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="px-6 py-4 border-b flex items-center justify-between bg-background">
            <div className="flex items-center gap-3">
              {(() => {
                const other = getOtherParticipant(activeConversation);
                return (
                  <>
                    <div className="relative">
                      <UserAvatar user={other} size="md" />
                      {other?.isOnline && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-background rounded-full" />}
                    </div>
                    <div>
                      <p className="font-semibold">{other?.name}</p>
                      <p className="text-xs text-muted-foreground">{other?.isOnline ? '🟢 Online' : `Last seen ${timeAgo(other?.lastSeen)}`}</p>
                    </div>
                  </>
                );
              })()}
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon"><Phone className="h-5 w-5" /></Button>
              <Button variant="ghost" size="icon"><Video className="h-5 w-5" /></Button>
              <Button variant="ghost" size="icon"><MoreVertical className="h-5 w-5" /></Button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {isLoadingMessages ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : messages.map((msg, i) => {
              const isMine = msg.sender?._id === user?._id || msg.sender === user?._id;
              const showDate = i === 0 || new Date(msg.createdAt).toDateString() !== new Date(messages[i - 1]?.createdAt).toDateString();
              return (
                <div key={msg._id}>
                  {showDate && (
                    <div className="text-center text-xs text-muted-foreground my-4">
                      {formatDate(msg.createdAt)}
                    </div>
                  )}
                  <div className={`flex items-end gap-2 ${isMine ? 'flex-row-reverse' : ''}`}>
                    {!isMine && <UserAvatar user={msg.sender} size="sm" />}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
                        isMine ? 'bg-primary text-primary-foreground rounded-br-sm' : 'bg-muted rounded-bl-sm'
                      }`}
                    >
                      {msg.type === 'image' ? (
                        <img src={msg.fileUrl} alt="shared" className="rounded-lg max-w-full" />
                      ) : msg.type === 'file' ? (
                        <a href={msg.fileUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 underline text-sm">
                          📎 {msg.fileName}
                        </a>
                      ) : (
                        <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                      )}
                      <p className={`text-xs mt-1 ${isMine ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {isMine && msg.isRead && ' ✓✓'}
                      </p>
                    </motion.div>
                  </div>
                </div>
              );
            })}

            {/* Typing indicator */}
            {activeTypingUsers.length > 0 && (
              <div className="flex items-end gap-2">
                <UserAvatar user={getOtherParticipant(activeConversation)} size="sm" />
                <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-3">
                  <div className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <motion.div key={i} className="w-2 h-2 bg-muted-foreground rounded-full"
                        animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, delay: i * 0.15, duration: 0.6 }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t bg-background">
            <form onSubmit={handleSend} className="flex items-center gap-2">
              <input ref={fileInputRef} type="file" className="hidden" onChange={handleSend} />
              <Button type="button" variant="ghost" size="icon" onClick={() => fileInputRef.current?.click()}>
                <Paperclip className="h-5 w-5" />
              </Button>
              <Input
                value={messageText}
                onChange={e => { setMessageText(e.target.value); handleTyping(); }}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder="Type a message..."
                className="flex-1"
              />
              <Button type="submit" size="icon" variant="gradient" disabled={sending || !messageText.trim()}>
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-semibold mb-2">Your Messages</h3>
            <p className="text-muted-foreground">Select a conversation to start chatting</p>
          </div>
        </div>
      )}
    </div>
  );
}
