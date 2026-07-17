const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  matchFreelancersForJob,
  getRecommendedJobs,
  getRecommendedGigs,
  getNearbyFreelancers,
} = require("../controllers/aiController");

router.get("/match-freelancers/:jobId", protect, matchFreelancersForJob);
router.get("/recommended-jobs", protect, getRecommendedJobs);
router.get("/recommended-gigs", getRecommendedGigs);
router.get("/nearby-freelancers", getNearbyFreelancers);

module.exports = router;
