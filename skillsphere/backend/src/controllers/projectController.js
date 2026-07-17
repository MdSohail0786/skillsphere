const Project = require('../models/Project');
const Transaction = require('../models/Transaction');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/apiResponse');

const notify = async (data) => { try { await Notification.create(data); } catch {} };

// GET /api/projects
const getMyProjects = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = {};
  if (req.user.role === 'freelancer') query.freelancer = req.user._id;
  else query.client = req.user._id;
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [projects, total] = await Promise.all([
    Project.find(query)
      .populate('client', 'name avatar')
      .populate('freelancer', 'name avatar')
      .populate('job', 'title')
      .sort('-updatedAt').skip(skip).limit(Number(limit)),
    Project.countDocuments(query),
  ]);
  return ApiResponse.paginated(res, 'Projects', projects, { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) });
});

// GET /api/projects/:id
const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('client', 'name avatar email')
    .populate('freelancer', 'name avatar email')
    .populate('job', 'title description');
  if (!project) return ApiResponse.notFound(res, 'Project not found');
  const isParticipant = [project.client._id, project.freelancer._id].some(id => id.toString() === req.user._id.toString());
  if (!isParticipant && req.user.role !== 'admin') return ApiResponse.forbidden(res, 'Access denied');
  return ApiResponse.success(res, 'Project details', project);
});

// PATCH /api/projects/:id/milestone/:milestoneId/submit
const submitMilestone = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return ApiResponse.notFound(res, 'Project not found');
  if (project.freelancer.toString() !== req.user._id.toString()) return ApiResponse.forbidden(res, 'Only the freelancer can submit milestones');

  const milestone = project.milestones.id(req.params.milestoneId);
  if (!milestone) return ApiResponse.notFound(res, 'Milestone not found');
  if (milestone.status !== 'in-progress' && milestone.status !== 'pending') {
    return ApiResponse.badRequest(res, 'Milestone cannot be submitted in its current state');
  }

  const deliverables = req.files?.map(f => f.path) || [];
  milestone.status = 'submitted';
  milestone.deliverables = [...(milestone.deliverables || []), ...deliverables];
  milestone.submittedAt = new Date();
  milestone.feedback = req.body.feedback || '';
  await project.save();

  await notify({
    recipient: project.client,
    sender: req.user._id,
    type: 'milestone_submitted',
    title: 'Milestone Submitted',
    body: `Freelancer submitted milestone: ${milestone.title}`,
    link: `/projects/${project._id}`,
    data: { projectId: project._id, milestoneId: milestone._id },
  });

  return ApiResponse.success(res, 'Milestone submitted', milestone);
});

// PATCH /api/projects/:id/milestone/:milestoneId/approve
const approveMilestone = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return ApiResponse.notFound(res, 'Project not found');
  if (project.client.toString() !== req.user._id.toString()) return ApiResponse.forbidden(res, 'Only the client can approve milestones');

  const milestone = project.milestones.id(req.params.milestoneId);
  if (!milestone) return ApiResponse.notFound(res, 'Milestone not found');
  if (milestone.status !== 'submitted') return ApiResponse.badRequest(res, 'Milestone not yet submitted');

  milestone.status = 'approved';
  milestone.approvedAt = new Date();

  // Calculate progress
  const totalMilestones = project.milestones.length;
  const completed = project.milestones.filter(m => ['approved', 'paid'].includes(m.status)).length;
  project.progress = Math.round((completed / totalMilestones) * 100);

  // Check if all milestones done
  if (project.progress === 100) project.status = 'completed';

  await project.save();

  await notify({
    recipient: project.freelancer,
    sender: req.user._id,
    type: 'milestone_approved',
    title: 'Milestone Approved! ✅',
    body: `Client approved milestone: ${milestone.title}`,
    link: `/projects/${project._id}`,
    data: { projectId: project._id, milestoneId: milestone._id },
  });

  return ApiResponse.success(res, 'Milestone approved', { milestone, progress: project.progress });
});

// POST /api/projects/:id/files
const uploadProjectFile = asyncHandler(async (req, res) => {
  if (!req.file) return ApiResponse.badRequest(res, 'No file provided');
  const project = await Project.findById(req.params.id);
  if (!project) return ApiResponse.notFound(res, 'Project not found');
  const isParticipant = [project.client, project.freelancer].some(id => id.toString() === req.user._id.toString());
  if (!isParticipant) return ApiResponse.forbidden(res, 'Access denied');

  project.files.push({ name: req.file.originalname, url: req.file.path, uploadedBy: req.user._id });
  await project.save();

  return ApiResponse.success(res, 'File uploaded', project.files);
});

// GET /api/projects/stats (for dashboard)
const getClientStats = asyncHandler(async (req, res) => {
  const [activeProjects, completedProjects, totalSpend, postedJobs] = await Promise.all([
    Project.countDocuments({ client: req.user._id, status: 'active' }),
    Project.countDocuments({ client: req.user._id, status: 'completed' }),
    Transaction.aggregate([
      { $match: { client: req.user._id, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    require('../models/Job').countDocuments({ client: req.user._id }),
  ]);
  return ApiResponse.success(res, 'Client stats', {
    activeProjects, completedProjects,
    totalSpend: totalSpend[0]?.total || 0,
    postedJobs,
  });
});

module.exports = { getMyProjects, getProjectById, submitMilestone, approveMilestone, uploadProjectFile, getClientStats };
