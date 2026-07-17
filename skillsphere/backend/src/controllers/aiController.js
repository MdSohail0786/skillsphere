const FreelancerProfile = require('../models/FreelancerProfile');
const Job = require('../models/Job');
const Gig = require('../models/Gig');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/apiResponse');

// Simple AI matching algorithm (no external API needed)
const calculateMatchScore = (freelancerSkills, jobSkills, freelancerRate, jobBudget, freelancerRating, freelancerLocation, jobLocation) => {
  let score = 0;

  // Skills match (40 points)
  if (jobSkills && jobSkills.length > 0 && freelancerSkills && freelancerSkills.length > 0) {
    const fSkills = freelancerSkills.map(s => (s.name || s).toLowerCase());
    const jSkills = jobSkills.map(s => s.toLowerCase());
    const matchedSkills = jSkills.filter(js => fSkills.some(fs => fs.includes(js) || js.includes(fs)));
    score += (matchedSkills.length / jSkills.length) * 40;
  }

  // Budget match (25 points)
  if (freelancerRate && jobBudget) {
    const { min, max } = jobBudget;
    if (freelancerRate >= min && freelancerRate <= max) score += 25;
    else if (freelancerRate < min) score += 15; // below budget - still ok
    else if (freelancerRate <= max * 1.2) score += 10; // slightly over budget
  } else {
    score += 15; // no rate info, neutral
  }

  // Rating match (20 points)
  if (freelancerRating) score += (freelancerRating / 5) * 20;

  // Location match (15 points)
  if (jobLocation?.preference === 'remote') {
    score += 15;
  } else if (freelancerLocation && jobLocation) {
    if (freelancerLocation.city?.toLowerCase() === jobLocation.city?.toLowerCase()) score += 15;
    else if (freelancerLocation.state?.toLowerCase() === jobLocation.state?.toLowerCase()) score += 10;
    else if (freelancerLocation.country?.toLowerCase() === jobLocation.country?.toLowerCase()) score += 5;
  }

  return Math.min(Math.round(score), 100);
};

// GET /api/ai/match-freelancers/:jobId - Best freelancers for a job
const matchFreelancersForJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) return ApiResponse.notFound(res, 'Job not found');

  // Get top freelancer profiles
  const profiles = await FreelancerProfile.find({ availability: { $ne: 'not-available' } })
    .populate('user', 'name avatar location isOnline lastSeen')
    .limit(100);

  const scored = profiles.map(profile => ({
    profile,
    matchScore: calculateMatchScore(
      profile.skills,
      job.skills,
      profile.hourlyRate,
      job.budget,
      profile.averageRating,
      profile.user?.location,
      job.location,
    ),
  }))
  .filter(item => item.matchScore >= 30)
  .sort((a, b) => b.matchScore - a.matchScore)
  .slice(0, 20);

  return ApiResponse.success(res, 'Best matched freelancers', scored);
});

// GET /api/ai/recommended-jobs - Jobs recommended for freelancer
const getRecommendedJobs = asyncHandler(async (req, res) => {
  const profile = await FreelancerProfile.findOne({ user: req.user._id });
  if (!profile) return ApiResponse.badRequest(res, 'Complete your freelancer profile first');

  const user = await User.findById(req.user._id);
  const jobs = await Job.find({ status: 'open' }).populate('client', 'name avatar').limit(100);

  const scored = jobs.map(job => ({
    job,
    matchScore: calculateMatchScore(
      profile.skills,
      job.skills,
      profile.hourlyRate,
      job.budget,
      profile.averageRating,
      user?.location,
      job.location,
    ),
  }))
  .filter(item => item.matchScore >= 25)
  .sort((a, b) => b.matchScore - a.matchScore)
  .slice(0, 20);

  return ApiResponse.success(res, 'Recommended jobs', scored);
});

// GET /api/ai/recommended-gigs - For clients, find best gigs
const getRecommendedGigs = asyncHandler(async (req, res) => {
  const { skills, budget } = req.query;
  const skillArr = skills ? skills.split(',').map(s => s.trim()) : [];

  const query = { status: 'active' };
  if (skillArr.length > 0) {
    query.$or = [
      { tags: { $in: skillArr.map(s => new RegExp(s, 'i')) } },
      { title: { $in: skillArr.map(s => new RegExp(s, 'i')) } },
    ];
  }
  if (budget) query['packages.basic.price'] = { $lte: Number(budget) };

  const gigs = await Gig.find(query)
    .populate('freelancer', 'name avatar location')
    .sort('-averageRating -orders')
    .limit(20);

  return ApiResponse.success(res, 'Recommended gigs', gigs);
});

// GET /api/ai/nearby-freelancers
const getNearbyFreelancers = asyncHandler(async (req, res) => {
  const { lat, lng, radius = 25, skills } = req.query;
  if (!lat || !lng) return ApiResponse.badRequest(res, 'Location coordinates required');

  const userQuery = {
    role: 'freelancer',
    isActive: true,
    'location.coordinates': {
      $near: {
        $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        $maxDistance: Number(radius) * 1000,
      },
    },
  };

  const users = await User.find(userQuery).select('_id').limit(50);
  const userIds = users.map(u => u._id);

  const profileQuery = { user: { $in: userIds }, availability: { $ne: 'not-available' } };
  if (skills) {
    const skillArr = skills.split(',').map(s => s.trim());
    profileQuery['skills.name'] = { $in: skillArr.map(s => new RegExp(s, 'i')) };
  }

  const profiles = await FreelancerProfile.find(profileQuery)
    .populate('user', 'name avatar location isOnline')
    .sort('-averageRating')
    .limit(20);

  return ApiResponse.success(res, 'Nearby freelancers', profiles);
});

module.exports = { matchFreelancersForJob, getRecommendedJobs, getRecommendedGigs, getNearbyFreelancers };
