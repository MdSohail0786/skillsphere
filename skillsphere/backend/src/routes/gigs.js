const express = require("express");
const router = express.Router();
const {
  protect: protect,
  restrictTo: restrictTo,
} = require("../middleware/auth");

const { uploadMultiple } = require("../config/cloudinary");
const {
  getAllGigs,
  getGigById,
  getMyGigs,
  createGig,
  updateGig,
  deleteGig,
  toggleGigStatus,
} = require("../controllers/gigController");

router.get("/", getAllGigs);
router.get("/my-gigs", protect, restrictTo("freelancer"), getMyGigs);
router.get("/:id", getGigById);
router.post(
  "/",
  protect,
  restrictTo("freelancer"),
  uploadMultiple("gigs", "images", 5),
  createGig,
);
router.put("/:id", protect, restrictTo("freelancer"), updateGig);
router.delete("/:id", protect, restrictTo("freelancer"), deleteGig);
router.patch(
  "/:id/toggle",
  protect,
  restrictTo("freelancer"),
  toggleGigStatus,
);

module.exports = router;
