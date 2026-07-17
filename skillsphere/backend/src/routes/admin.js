const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../middleware/auth");
const {
  getDashboard,
  getUsers,
  banUser,
  unbanUser,
  changeUserRole,
  deleteUser,
  getReports,
  resolveReport,
  verifyFreelancer,
  getTransactions,
} = require("../controllers/adminController");

const adminOnly = [protect, restrictTo("admin")];

router.get("/dashboard", ...adminOnly, getDashboard);
router.get("/users", ...adminOnly, getUsers);
router.patch("/users/:id/ban", ...adminOnly, banUser);
router.patch("/users/:id/unban", ...adminOnly, unbanUser);
router.patch("/users/:id/role", ...adminOnly, changeUserRole);
router.delete("/users/:id", ...adminOnly, deleteUser);
router.get("/reports", ...adminOnly, getReports);
router.patch("/reports/:id", ...adminOnly, resolveReport);
router.patch("/freelancers/:id/verify", ...adminOnly, verifyFreelancer);
router.get("/transactions", ...adminOnly, getTransactions);

module.exports = router;
