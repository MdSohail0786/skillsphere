const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const { uploadSingle } = require("../config/cloudinary");
const {
  getConversations,
  getMessages,
  createOrGetConversation,
  sendMessage,
} = require("../controllers/chatController");

router.get("/conversations", protect, getConversations);
router.post("/conversations", protect, createOrGetConversation);
router.get("/conversations/:id/messages", protect, getMessages);
router.post(
  "/conversations/:id/messages",
  protect,
  uploadSingle("chat-files", "file"),
  sendMessage,
);

module.exports = router;
