const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const { uploadSingle } = require("../config/cloudinary");
const {
  getMyProjects,
  getProjectById,
  submitMilestone,
  approveMilestone,
  uploadProjectFile,
  getClientStats,
} = require("../controllers/projectController");

router.get("/", protect, getMyProjects);
router.get("/stats", protect, getClientStats);
router.get("/:id", protect, getProjectById);
router.patch(
  "/:id/milestone/:milestoneId/submit",
  protect,
  uploadMultiple("deliverables", "deliverables", 10),
  submitMilestone,
);
router.patch(
  "/:id/milestone/:milestoneId/approve",
  protect,
  approveMilestone,
);
router.post(
  "/:id/files",
  protect,
  uploadSingle("project-files", "file"),
  uploadProjectFile,
);

function uploadMultiple(folder, fieldName, maxCount) {
  const { uploadMultiple: um } = require("../config/cloudinary");
  return um(folder, fieldName, maxCount);
}
module.exports = router;
