const Proposal = require('../models/Proposal');
const Job = require('../models/Job');
const Project = require('../models/Project');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/apiResponse');

const createNotification = async (data) => {
  try { await Notification.create(data); } catch (e) {}
};

// POST /api/proposals
const submitProposal = asyncHandler(async (req, res) => {
  if (req.user.role !== 'freelancer') return ApiResponse.forbidden(res, 'Only freelancers can submit proposals');
  const { jobId, coverLetter, bidAmount, bidType, estimatedDays, milestones } = req.body;

  const job = await Job.findById(jobId);
  if (!job) return ApiResponse.notFound(res, 'Job not found');
  if (job.status !== 'open') return ApiResponse.badRequest(res, 'Job is not accepting proposals');

  const existing = await Proposal.findOne({ job: jobId, freelancer: req.user._id });
  if (existing) return ApiResponse.badRequest(res, 'You already submitted a proposal for this job');

  const attachments = req.files?.map(f => f.path) || [];
  const proposal = await Proposal.create({
    job: jobId, freelancer: req.user._id,
    coverLetter, bidAmount, bidType: bidType || job.budget.type,
    estimatedDays, milestones, attachments,
  });

  await Job.findByIdAndUpdate(jobId, {
    $push: { proposals: proposal._id },
    $inc: { proposalCount: 1 },
  });

  await createNotification({
    recipient: job.client,
    sender: req.user._id,
    type: 'new_proposal',
    title: 'New Proposal Received',
    body: `${req.user.name} submitted a proposal for your job: ${job.title}`,
    link: `/jobs/${jobId}/proposals`,
    data: { proposalId: proposal._id, jobId },
  });

  return ApiResponse.created(res, 'Proposal submitted', proposal);
});

// GET /api/proposals/my-proposals
const getMyProposals = asyncHandler(async (req, res) => {
  const proposals = await Proposal.find({ freelancer: req.user._id })
    .populate('job', 'title budget status client')
    .sort('-createdAt');
  return ApiResponse.success(res, 'My proposals', proposals);
});

// GET /api/proposals/:id
const getProposalById = asyncHandler(async (req, res) => {
  const proposal = await Proposal.findById(req.params.id)
    .populate('freelancer', 'name avatar bio')
    .populate('job', 'title budget client');
  if (!proposal) return ApiResponse.notFound(res, 'Proposal not found');
  return ApiResponse.success(res, 'Proposal', proposal);
});

// PATCH /api/proposals/:id/accept
const acceptProposal = asyncHandler(async (req, res) => {
  const proposal = await Proposal.findById(req.params.id).populate('job');
  if (!proposal) return ApiResponse.notFound(res, 'Proposal not found');
  if (proposal.job.client.toString() !== req.user._id.toString()) {
    return ApiResponse.forbidden(res, 'Unauthorized');
  }
  if (proposal.status !== 'pending') return ApiResponse.badRequest(res, 'Proposal already processed');

  proposal.status = 'accepted';
  await proposal.save();

  // Reject other proposals
  await Proposal.updateMany(
    { job: proposal.job._id, _id: { $ne: proposal._id }, status: 'pending' },
    { status: 'rejected' }
  );

  // Update job status
  await Job.findByIdAndUpdate(proposal.job._id, { status: 'in-progress', hiredFreelancer: proposal.freelancer });

  // Create project
  const project = await Project.create({
    job: proposal.job._id,
    proposal: proposal._id,
    client: req.user._id,
    freelancer: proposal.freelancer,
    title: proposal.job.title,
    totalAmount: proposal.bidAmount,
    milestones: proposal.milestones?.map(m => ({ ...m, status: 'pending' })) || [],
    deadline: new Date(Date.now() + proposal.estimatedDays * 24 * 60 * 60 * 1000),
  });

  await createNotification({
    recipient: proposal.freelancer,
    sender: req.user._id,
    type: 'proposal_accepted',
    title: 'Proposal Accepted! 🎉',
    body: `Your proposal for "${proposal.job.title}" was accepted`,
    link: `/projects/${project._id}`,
    data: { projectId: project._id },
  });

  return ApiResponse.success(res, 'Proposal accepted and project created', { proposal, project });
});

// PATCH /api/proposals/:id/reject
const rejectProposal = asyncHandler(async (req, res) => {
  const proposal = await Proposal.findById(req.params.id).populate('job', 'client title');
  if (!proposal) return ApiResponse.notFound(res, 'Proposal not found');
  if (proposal.job.client.toString() !== req.user._id.toString()) {
    return ApiResponse.forbidden(res, 'Unauthorized');
  }
  proposal.status = 'rejected';
  proposal.clientNote = req.body.reason || '';
  await proposal.save();

  await createNotification({
    recipient: proposal.freelancer,
    sender: req.user._id,
    type: 'proposal_rejected',
    title: 'Proposal Update',
    body: `Your proposal for "${proposal.job.title}" was not selected`,
    data: { jobId: proposal.job._id },
  });

  return ApiResponse.success(res, 'Proposal rejected', proposal);
});

// DELETE /api/proposals/:id
const withdrawProposal = asyncHandler(async (req, res) => {
  const proposal = await Proposal.findOne({ _id: req.params.id, freelancer: req.user._id });
  if (!proposal) return ApiResponse.notFound(res, 'Proposal not found');
  if (proposal.status !== 'pending') return ApiResponse.badRequest(res, 'Cannot withdraw processed proposal');
  proposal.status = 'withdrawn';
  await proposal.save();
  await Job.findByIdAndUpdate(proposal.job, { $inc: { proposalCount: -1 } });
  return ApiResponse.success(res, 'Proposal withdrawn');
});

module.exports = { submitProposal, getMyProposals, getProposalById, acceptProposal, rejectProposal, withdrawProposal };
