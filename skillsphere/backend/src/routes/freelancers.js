const express = require("express");
const router = express.Router();
const {
  protect: protect,
  restrictTo: restrictTo,
} = require("../middleware/auth");

const { uploadMultiple } = require("../config/cloudinary");
const {
  getAllFreelancers,
  getMyProfile,
  getFreelancerById,
  updateFreelancerProfile,
  addPortfolioItem,
  deletePortfolioItem,
  getFreelancerStats,
} = require("../controllers/freelancerController");

router.get("/", getAllFreelancers);
router.get("/profile/me", protect, restrictTo("freelancer"), getMyProfile);
router.get("/stats", protect, restrictTo("freelancer"), getFreelancerStats);
router.get("/:userId", getFreelancerById);
router.put(
  "/profile",
  protect,
  restrictTo("freelancer"),
  updateFreelancerProfile,
);
router.post(
  "/portfolio",
  protect,
  restrictTo("freelancer"),
  uploadMultiple("portfolio", "images", 10),
  addPortfolioItem,
);
router.delete(
  "/portfolio/:itemId",
  protect,
  restrictTo("freelancer"),
  deletePortfolioItem,
);

module.exports = router;
