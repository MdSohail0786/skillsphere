const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../middleware/auth");
const { uploadMultiple } = require("../config/cloudinary");
const {
  getAllJobs,
  getJobById,
  getMyJobs,
  createJob,
  updateJob,
  deleteJob,
  getJobProposals,
} = require("../controllers/jobController");

router.get("/", getAllJobs);
router.get("/my-jobs", protect, restrictTo("client", "admin"), getMyJobs);
router.get("/:id", getJobById);
router.get(
  "/:id/proposals",
  protect,
  restrictTo("client", "admin"),
  getJobProposals,
);
router.post(
  "/",
  protect,
  restrictTo("client", "admin"),
  uploadMultiple("job-attachments", "attachments", 5),
  createJob,
);
router.put("/:id", protect, restrictTo("client", "admin"), updateJob);
router.delete("/:id", protect, restrictTo("client", "admin"), deleteJob);

module.exports = router;
