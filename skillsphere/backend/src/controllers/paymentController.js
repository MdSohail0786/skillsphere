const Razorpay = require('razorpay');
const crypto = require('crypto');
const Transaction = require('../models/Transaction');
const Project = require('../models/Project');
const FreelancerProfile = require('../models/FreelancerProfile');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/apiResponse');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const PLATFORM_FEE_PERCENT = 10; // 10%

// POST /api/payments/create-order
const createOrder = asyncHandler(async (req, res) => {
  const { projectId, milestoneId, amount } = req.body;
  const project = await Project.findById(projectId);
  if (!project) return ApiResponse.notFound(res, 'Project not found');
  if (project.client.toString() !== req.user._id.toString()) return ApiResponse.forbidden(res, 'Unauthorized');

  const milestone = milestoneId ? project.milestones.id(milestoneId) : null;
  if (milestoneId && !milestone) return ApiResponse.notFound(res, 'Milestone not found');

  const amountInPaise = Math.round(amount * 100);
  const receipt = `rcpt_${Date.now()}`;

  const order = await razorpay.orders.create({
    amount: amountInPaise,
    currency: 'INR',
    receipt,
    notes: { projectId, milestoneId: milestoneId || '', clientId: req.user._id.toString() },
  });

  const transaction = await Transaction.create({
    project: projectId,
    milestone: milestoneId || undefined,
    client: req.user._id,
    freelancer: project.freelancer,
    amount,
    platformFee: (amount * PLATFORM_FEE_PERCENT) / 100,
    netAmount: amount - (amount * PLATFORM_FEE_PERCENT) / 100,
    currency: 'INR',
    type: 'payment',
    status: 'pending',
    razorpayOrderId: order.id,
    receipt,
    description: milestone ? `Payment for milestone: ${milestone.title}` : 'Project payment',
  });

  return ApiResponse.success(res, 'Order created', {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    key: process.env.RAZORPAY_KEY_ID,
    transactionId: transaction._id,
  });
});

// POST /api/payments/verify
const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, transactionId } = req.body;

  const expectedSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expectedSig !== razorpay_signature) {
    return ApiResponse.badRequest(res, 'Payment verification failed');
  }

  const transaction = await Transaction.findByIdAndUpdate(transactionId, {
    status: 'completed',
    razorpayPaymentId: razorpay_payment_id,
    razorpaySignature: razorpay_signature,
  }, { new: true });

  // If milestone payment, update milestone status
  if (transaction.milestone) {
    const project = await Project.findById(transaction.project);
    const milestone = project?.milestones.id(transaction.milestone);
    if (milestone) {
      milestone.status = 'paid';
      milestone.paidAt = new Date();
      project.paidAmount = (project.paidAmount || 0) + transaction.amount;
      await project.save();
    }
    // Update freelancer earnings
    await FreelancerProfile.findOneAndUpdate(
      { user: transaction.freelancer },
      { $inc: { totalEarnings: transaction.netAmount } }
    );
    await Notification.create({
      recipient: transaction.freelancer,
      sender: req.user._id,
      type: 'payment_released',
      title: 'Payment Released! 💰',
      body: `You received ₹${transaction.netAmount} for milestone payment`,
      data: { transactionId: transaction._id },
    });
  }

  return ApiResponse.success(res, 'Payment verified and processed', transaction);
});

// GET /api/payments/transactions
const getTransactions = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const query = req.user.role === 'client' ? { client: req.user._id } : { freelancer: req.user._id };
  const skip = (Number(page) - 1) * Number(limit);
  const [transactions, total] = await Promise.all([
    Transaction.find(query).populate('project', 'title').sort('-createdAt').skip(skip).limit(Number(limit)),
    Transaction.countDocuments(query),
  ]);
  return ApiResponse.paginated(res, 'Transactions', transactions, { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) });
});

// GET /api/payments/transactions/:id
const getTransactionById = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findById(req.params.id)
    .populate('client', 'name email')
    .populate('freelancer', 'name email')
    .populate('project', 'title');
  if (!transaction) return ApiResponse.notFound(res, 'Transaction not found');
  const isParty = [transaction.client._id, transaction.freelancer._id].some(
    id => id.toString() === req.user._id.toString()
  );
  if (!isParty && req.user.role !== 'admin') return ApiResponse.forbidden(res, 'Access denied');
  return ApiResponse.success(res, 'Transaction', transaction);
});

module.exports = { createOrder, verifyPayment, getTransactions, getTransactionById };
