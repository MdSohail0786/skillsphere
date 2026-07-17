const express = require("express");
const router = express.Router();
const { protect: protect } = require("../middleware/auth");

const { uploadSingle, uploadMultiple } = require("../config/cloudinary");
const {
  getUserProfile,
  updateProfile,
  updateAvatar,
  updateCoverImage,
  changePassword,
  searchUsers,
  getNearbyUsers,
} = require("../controllers/userController");

router.get("/search", searchUsers);
router.get("/nearby", getNearbyUsers);
router.get("/profile/:id", getUserProfile);
router.put("/profile", protect, updateProfile);
router.put(
  "/avatar",
  protect,
  uploadSingle("avatars", "avatar"),
  updateAvatar,
);
router.put(
  "/cover-image",
  protect,
  uploadSingle("covers", "coverImage"),
  updateCoverImage,
);
router.put("/change-password", protect, changePassword);

module.exports = router;
