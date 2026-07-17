const Job = require('../models/Job');
const Proposal = require('../models/Proposal');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/apiResponse');

// GET /api/jobs
const getAllJobs = asyncHandler(async (req, res) => {
  const { q, category, skills, budgetType, minBudget, maxBudget, duration, experience,
    location, city, state, page = 1, limit = 20, sort = '-createdAt' } = req.query;
  const query = { status: 'open' };
  if (q) query.$text = { $search: q };
  if (category) query.category = category;
  if (skills) query.skills = { $in: skills.split(',').map(s => new RegExp(s.trim(), 'i')) };
  if (budgetType) query['budget.type'] = budgetType;
  if (minBudget) query['budget.min'] = { $gte: Number(minBudget) };
  if (maxBudget) query['budget.max'] = { $lte: Number(maxBudget) };
  if (duration) query.duration = duration;
  if (experience) query.experienceLevel = experience;
  if (location) query['location.preference'] = location;
  if (city) query['location.city'] = new RegExp(city, 'i');
  if (state) query['location.state'] = new RegExp(state, 'i');

  const skip = (Number(page) - 1) * Number(limit);
  const [jobs, total] = await Promise.all([
    Job.find(query).populate('client', 'name avatar location').sort(sort).skip(skip).limit(Number(limit)),
    Job.countDocuments(query),
  ]);
  return ApiResponse.paginated(res, 'Jobs found', jobs, {
    page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit),
  });
});

// GET /api/jobs/:id
const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)
    .populate('client', 'name avatar bio location')
    .populate({ path: 'proposals', populate: { path: 'freelancer', select: 'name avatar' } });
  if (!job) return ApiResponse.notFound(res, 'Job not found');
  await Job.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
  return ApiResponse.success(res, 'Job details', job);
});

// GET /api/jobs/my-jobs
const getMyJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ client: req.user._id }).sort('-createdAt').populate('hiredFreelancer', 'name avatar');
  return ApiResponse.success(res, 'My jobs', jobs);
});

// POST /api/jobs
const createJob = asyncHandler(async (req, res) => {
  if (req.user.role !== 'client' && req.user.role !== 'admin') {
    return ApiResponse.forbidden(res, 'Only clients can post jobs');
  }
  const { title, description, category, subcategory, skills, budget, duration, experienceLevel, location, deadline } = req.body;
  const attachments = req.files?.map(f => f.path) || [];
  const job = await Job.create({
    client: req.user._id, title, description, category, subcategory,
    skills: typeof skills === 'string' ? skills.split(',').map(s => s.trim()) : skills,
    budget: typeof budget === 'string' ? JSON.parse(budget) : budget,
    duration, experienceLevel,
    location: typeof location === 'string' ? JSON.parse(location) : location,
    deadline, attachments,
  });
  return ApiResponse.created(res, 'Job posted successfully', job);
});

// PUT /api/jobs/:id
const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, client: req.user._id });
  if (!job) return ApiResponse.notFound(res, 'Job not found or unauthorized');
  if (job.status !== 'open') return ApiResponse.badRequest(res, 'Cannot edit a non-open job');
  const allowed = ['title', 'description', 'category', 'skills', 'budget', 'duration', 'experienceLevel', 'location', 'deadline'];
  allowed.forEach(f => { if (req.body[f] !== undefined) job[f] = req.body[f]; });
  await job.save();
  return ApiResponse.success(res, 'Job updated', job);
});

// DELETE /api/jobs/:id
const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, client: req.user._id });
  if (!job) return ApiResponse.notFound(res, 'Job not found or unauthorized');
  job.status = 'closed';
  await job.save();
  return ApiResponse.success(res, 'Job closed');
});

// GET /api/jobs/:id/proposals
const getJobProposals = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, client: req.user._id });
  if (!job) return ApiResponse.notFound(res, 'Job not found or unauthorized');
  const proposals = await Proposal.find({ job: req.params.id })
    .populate('freelancer', 'name avatar bio location')
    .sort('-createdAt');
  return ApiResponse.success(res, 'Proposals', proposals);
});

module.exports = { getAllJobs, getJobById, getMyJobs, createJob, updateJob, deleteJob, getJobProposals };
