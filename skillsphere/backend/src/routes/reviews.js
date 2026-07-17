const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  createReview,
  getUserReviews,
  respondToReview,
} = require("../controllers/reviewController");

router.post("/", protect, createReview);
router.get("/user/:userId", getUserReviews);
router.post("/:id/respond", protect, respondToReview);

module.exports = router;
