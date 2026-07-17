const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../middleware/auth");
const {
  createOrder,
  verifyPayment,
  getTransactions,
  getTransactionById,
} = require("../controllers/paymentController");

router.post("/create-order", protect, restrictTo("client"), createOrder);
router.post("/verify", protect, verifyPayment);
router.get("/transactions", protect, getTransactions);
router.get("/transactions/:id", protect, getTransactionById);

module.exports = router;
