const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../middleware/auth");
const { uploadMultiple } = require("../config/cloudinary");
const {
  submitProposal,
  getMyProposals,
  getProposalById,
  acceptProposal,
  rejectProposal,
  withdrawProposal,
} = require("../controllers/proposalController");

router.post(
  "/",
  protect,
  restrictTo("freelancer"),
  uploadMultiple("proposals", "attachments", 3),
  submitProposal,
);
router.get(
  "/my-proposals",
  protect,
  restrictTo("freelancer"),
  getMyProposals,
);
router.get("/:id", protect, getProposalById);
router.patch(
  "/:id/accept",
  protect,
  restrictTo("client", "admin"),
  acceptProposal,
);
router.patch(
  "/:id/reject",
  protect,
  restrictTo("client", "admin"),
  rejectProposal,
);
router.delete("/:id", protect, restrictTo("freelancer"), withdrawProposal);

module.exports = router;
