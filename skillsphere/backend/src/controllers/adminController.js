const User = require('../models/User');
const Job = require('../models/Job');
const Gig = require('../models/Gig');
const Project = require('../models/Project');
const Transaction = require('../models/Transaction');
const Report = require('../models/Report');
const FreelancerProfile = require('../models/FreelancerProfile');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/apiResponse');

// GET /api/admin/dashboard
const getDashboard = asyncHandler(async (req, res) => {
  const [
    totalUsers, totalFreelancers, totalClients,
    activeProjects, completedProjects,
    totalRevenue, monthlyRevenue,
    openJobs, pendingReports,
  ] = await Promise.all([
    User.countDocuments({ isBanned: false }),
    User.countDocuments({ role: 'freelancer', isBanned: false }),
    User.countDocuments({ role: 'client', isBanned: false }),
    Project.countDocuments({ status: 'active' }),
    Project.countDocuments({ status: 'completed' }),
    Transaction.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$platformFee' } } }]),
    Transaction.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: new Date(new Date().setDate(1)) } } },
      { $group: { _id: null, total: { $sum: '$platformFee' } } },
    ]),
    Job.countDocuments({ status: 'open' }),
    Report.countDocuments({ status: 'pending' }),
  ]);

  // User growth last 7 days
  const userGrowth = await User.aggregate([
    { $match: { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  return ApiResponse.success(res, 'Admin dashboard', {
    stats: {
      totalUsers, totalFreelancers, totalClients,
      activeProjects, completedProjects,
      totalRevenue: totalRevenue[0]?.total || 0,
      monthlyRevenue: monthlyRevenue[0]?.total || 0,
      openJobs, pendingReports,
    },
    userGrowth,
  });
});

// GET /api/admin/users
const getUsers = asyncHandler(async (req, res) => {
  const { role, status, search, page = 1, limit = 20 } = req.query;
  const query = {};
  if (role) query.role = role;
  if (status === 'banned') query.isBanned = true;
  if (status === 'active') query.isBanned = false;
  if (search) query.$or = [
    { name: new RegExp(search, 'i') },
    { email: new RegExp(search, 'i') },
  ];

  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(query).sort('-createdAt').skip(skip).limit(Number(limit)),
    User.countDocuments(query),
  ]);
  return ApiResponse.paginated(res, 'Users', users, { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) });
});

// PATCH /api/admin/users/:id/ban
const banUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return ApiResponse.notFound(res, 'User not found');
  if (user.role === 'admin') return ApiResponse.forbidden(res, 'Cannot ban admin');
  user.isBanned = true;
  user.banReason = req.body.reason || 'Violated terms of service';
  await user.save();
  return ApiResponse.success(res, 'User banned', user);
});

// PATCH /api/admin/users/:id/unban
const unbanUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isBanned: false, banReason: '' }, { new: true });
  if (!user) return ApiResponse.notFound(res, 'User not found');
  return ApiResponse.success(res, 'User unbanned', user);
});

// PATCH /api/admin/users/:id/role
const changeUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['freelancer', 'client', 'admin'].includes(role)) return ApiResponse.badRequest(res, 'Invalid role');
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) return ApiResponse.notFound(res, 'User not found');
  return ApiResponse.success(res, 'Role updated', user);
});

// DELETE /api/admin/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isActive: false, isBanned: true }, { new: true });
  if (!user) return ApiResponse.notFound(res, 'User not found');
  return ApiResponse.success(res, 'User deactivated');
});

// GET /api/admin/reports
const getReports = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status) query.status = status;
  const skip = (Number(page) - 1) * Number(limit);
  const [reports, total] = await Promise.all([
    Report.find(query).populate('reporter', 'name email').populate('reportedUser', 'name email').sort('-createdAt').skip(skip).limit(Number(limit)),
    Report.countDocuments(query),
  ]);
  return ApiResponse.paginated(res, 'Reports', reports, { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) });
});

// PATCH /api/admin/reports/:id
const resolveReport = asyncHandler(async (req, res) => {
  const report = await Report.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status || 'resolved', adminNote: req.body.note, resolvedBy: req.user._id, resolvedAt: new Date() },
    { new: true }
  );
  if (!report) return ApiResponse.notFound(res, 'Report not found');
  return ApiResponse.success(res, 'Report updated', report);
});

// PATCH /api/admin/freelancers/:id/verify
const verifyFreelancer = asyncHandler(async (req, res) => {
  const profile = await FreelancerProfile.findOneAndUpdate(
    { user: req.params.id },
    { isVerified: true, verifiedAt: new Date() },
    { new: true }
  );
  if (!profile) return ApiResponse.notFound(res, 'Freelancer profile not found');
  return ApiResponse.success(res, 'Freelancer verified', profile);
});

// GET /api/admin/transactions
const getTransactions = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status) query.status = status;
  const skip = (Number(page) - 1) * Number(limit);
  const [transactions, total] = await Promise.all([
    Transaction.find(query).populate('client', 'name email').populate('freelancer', 'name email').sort('-createdAt').skip(skip).limit(Number(limit)),
    Transaction.countDocuments(query),
  ]);
  return ApiResponse.paginated(res, 'Transactions', transactions, { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) });
});

module.exports = { getDashboard, getUsers, banUser, unbanUser, changeUserRole, deleteUser, getReports, resolveReport, verifyFreelancer, getTransactions };
