const { Conversation, Message } = require('../models/Message');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/apiResponse');

// GET /api/chat/conversations
const getConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id })
    .populate('participants', 'name avatar isOnline lastSeen')
    .populate('lastMessage')
    .sort('-lastMessageAt');
  return ApiResponse.success(res, 'Conversations', conversations);
});

// GET /api/chat/conversations/:id/messages
const getMessages = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50 } = req.query;
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation) return ApiResponse.notFound(res, 'Conversation not found');
  if (!conversation.participants.includes(req.user._id)) return ApiResponse.forbidden(res, 'Access denied');

  const skip = (Number(page) - 1) * Number(limit);
  const messages = await Message.find({ conversation: req.params.id })
    .populate('sender', 'name avatar')
    .sort('-createdAt')
    .skip(skip)
    .limit(Number(limit));

  // Mark as read
  await Message.updateMany(
    { conversation: req.params.id, sender: { $ne: req.user._id }, isRead: false },
    { isRead: true, readAt: new Date() }
  );
  // Reset unread count
  await Conversation.findByIdAndUpdate(req.params.id, {
    [`unreadCount.${req.user._id}`]: 0,
  });

  return ApiResponse.success(res, 'Messages', messages.reverse());
});

// POST /api/chat/conversations
const createOrGetConversation = asyncHandler(async (req, res) => {
  const { recipientId, projectId } = req.body;
  // Check if conversation already exists
  let conversation = await Conversation.findOne({
    participants: { $all: [req.user._id, recipientId], $size: 2 },
    ...(projectId ? { project: projectId } : {}),
  });

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [req.user._id, recipientId],
      ...(projectId ? { project: projectId } : {}),
    });
  }
  await conversation.populate('participants', 'name avatar isOnline lastSeen');
  return ApiResponse.success(res, 'Conversation', conversation);
});

// POST /api/chat/conversations/:id/messages
const sendMessage = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation) return ApiResponse.notFound(res, 'Conversation not found');
  if (!conversation.participants.includes(req.user._id)) return ApiResponse.forbidden(res, 'Access denied');

  const fileUrl = req.file?.path || null;
  const fileName = req.file?.originalname || null;
  const message = await Message.create({
    conversation: req.params.id,
    sender: req.user._id,
    content: req.body.content || '',
    type: req.file ? (req.file.mimetype.startsWith('image') ? 'image' : 'file') : 'text',
    fileUrl, fileName,
  });

  // Update conversation
  const otherParticipants = conversation.participants.filter(p => p.toString() !== req.user._id.toString());
  const unreadUpdate = {};
  otherParticipants.forEach(p => {
    unreadUpdate[`unreadCount.${p}`] = (conversation.unreadCount?.get(p.toString()) || 0) + 1;
  });

  await Conversation.findByIdAndUpdate(req.params.id, {
    lastMessage: message._id,
    lastMessageAt: new Date(),
    ...unreadUpdate,
  });

  await message.populate('sender', 'name avatar');
  return ApiResponse.created(res, 'Message sent', message);
});

module.exports = { getConversations, getMessages, createOrGetConversation, sendMessage };
