const FreelancerProfile = require('../models/FreelancerProfile');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/apiResponse');

// GET /api/freelancers
const getAllFreelancers = asyncHandler(async (req, res) => {
  const {
    skills, minRate, maxRate, rating, availability, level,
    city, state, country, pincode, page = 1, limit = 20, sort = '-averageRating',
  } = req.query;

  const profileQuery = {};
  if (skills) {
    const skillArr = skills.split(',').map(s => s.trim());
    profileQuery['skills.name'] = { $in: skillArr.map(s => new RegExp(s, 'i')) };
  }
  if (minRate) profileQuery.hourlyRate = { ...profileQuery.hourlyRate, $gte: Number(minRate) };
  if (maxRate) profileQuery.hourlyRate = { ...profileQuery.hourlyRate, $lte: Number(maxRate) };
  if (rating) profileQuery.averageRating = { $gte: Number(rating) };
  if (availability) profileQuery.availability = availability;
  if (level) profileQuery.level = level;

  // Build user location filter
  const userQuery = { role: 'freelancer', isActive: true, isBanned: false };
  if (city) userQuery['location.city'] = new RegExp(city, 'i');
  if (state) userQuery['location.state'] = new RegExp(state, 'i');
  if (country) userQuery['location.country'] = new RegExp(country, 'i');
  if (pincode) userQuery['location.pincode'] = pincode;

  const users = await User.find(userQuery).select('_id');
  const userIds = users.map(u => u._id);
  profileQuery.user = { $in: userIds };

  const skip = (Number(page) - 1) * Number(limit);
  const [profiles, total] = await Promise.all([
    FreelancerProfile.find(profileQuery)
      .populate('user', 'name avatar location lastSeen isOnline')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit)),
    FreelancerProfile.countDocuments(profileQuery),
  ]);

  return ApiResponse.paginated(res, 'Freelancers found', profiles, {
    page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit),
  });
});

// GET /api/freelancers/profile
const getMyProfile = asyncHandler(async (req, res) => {
  let profile = await FreelancerProfile.findOne({ user: req.user._id }).populate('user', 'name email avatar coverImage location');
  if (!profile) {
    profile = await FreelancerProfile.create({ user: req.user._id, title: 'Freelancer' });
  }
  return ApiResponse.success(res, 'Freelancer profile', profile);
});

// GET /api/freelancers/:userId
const getFreelancerById = asyncHandler(async (req, res) => {
  const profile = await FreelancerProfile.findOne({ user: req.params.userId })
    .populate('user', 'name email avatar coverImage location bio');
  if (!profile) return ApiResponse.notFound(res, 'Freelancer profile not found');
  return ApiResponse.success(res, 'Freelancer profile', profile);
});

// PUT /api/freelancers/profile
const updateFreelancerProfile = asyncHandler(async (req, res) => {
  const allowed = ['title', 'overview', 'skills', 'experience', 'education',
    'hourlyRate', 'availability', 'languages', 'certifications'];
  const updates = {};
  allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

  const profile = await FreelancerProfile.findOneAndUpdate(
    { user: req.user._id },
    updates,
    { new: true, upsert: true, runValidators: true }
  ).populate('user', 'name email avatar');

  return ApiResponse.success(res, 'Profile updated', profile);
});

// POST /api/freelancers/portfolio
const addPortfolioItem = asyncHandler(async (req, res) => {
  const { title, description, githubLink, liveLink, technologies } = req.body;
  const images = req.files?.map(f => f.path) || [];

  const profile = await FreelancerProfile.findOneAndUpdate(
    { user: req.user._id },
    { $push: { portfolio: { title, description, images, githubLink, liveLink, technologies: technologies?.split(',') || [] } } },
    { new: true, upsert: true }
  );
  return ApiResponse.success(res, 'Portfolio item added', profile.portfolio);
});

// DELETE /api/freelancers/portfolio/:itemId
const deletePortfolioItem = asyncHandler(async (req, res) => {
  const profile = await FreelancerProfile.findOneAndUpdate(
    { user: req.user._id },
    { $pull: { portfolio: { _id: req.params.itemId } } },
    { new: true }
  );
  return ApiResponse.success(res, 'Portfolio item removed', profile.portfolio);
});

// GET /api/freelancers/stats
const getFreelancerStats = asyncHandler(async (req, res) => {
  const profile = await FreelancerProfile.findOne({ user: req.user._id });
  const Project = require('../models/Project');
  const [activeProjects, completedProjects, pendingProposals] = await Promise.all([
    Project.countDocuments({ freelancer: req.user._id, status: 'active' }),
    Project.countDocuments({ freelancer: req.user._id, status: 'completed' }),
    require('../models/Proposal').countDocuments({ freelancer: req.user._id, status: 'pending' }),
  ]);
  return ApiResponse.success(res, 'Stats', {
    totalEarnings: profile?.totalEarnings || 0,
    averageRating: profile?.averageRating || 0,
    totalReviews: profile?.totalReviews || 0,
    activeProjects,
    completedProjects,
    pendingProposals,
    level: profile?.level || 'rising-talent',
  });
});

module.exports = { getAllFreelancers, getMyProfile, getFreelancerById, updateFreelancerProfile, addPortfolioItem, deletePortfolioItem, getFreelancerStats };
