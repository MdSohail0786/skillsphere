const User = require('../models/User');
const FreelancerProfile = require('../models/FreelancerProfile');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/apiResponse');
const { deleteFile } = require('../config/cloudinary');

// GET /api/users/profile/:id
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return ApiResponse.notFound(res, 'User not found');
  let profile = null;
  if (user.role === 'freelancer') {
    profile = await FreelancerProfile.findOne({ user: user._id });
  }
  return ApiResponse.success(res, 'User profile', { user, profile });
});

// PUT /api/users/profile
const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'bio', 'phone', 'location'];
  const updates = {};
  allowedFields.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  return ApiResponse.success(res, 'Profile updated', user);
});

// PUT /api/users/avatar
const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) return ApiResponse.badRequest(res, 'No file uploaded');
  const user = await User.findById(req.user._id);
  // Delete old avatar from cloudinary if exists
  if (user.avatar && user.avatar.includes('cloudinary')) {
    const parts = user.avatar.split('/');
    const publicId = parts.slice(-2).join('/').replace(/\.[^.]+$/, '');
    await deleteFile(publicId).catch(() => {});
  }
  user.avatar = req.file.path;
  await user.save();
  return ApiResponse.success(res, 'Avatar updated', { avatar: user.avatar });
});

// PUT /api/users/cover-image
const updateCoverImage = asyncHandler(async (req, res) => {
  if (!req.file) return ApiResponse.badRequest(res, 'No file uploaded');
  const user = await User.findByIdAndUpdate(
    req.user._id, { coverImage: req.file.path }, { new: true }
  );
  return ApiResponse.success(res, 'Cover image updated', { coverImage: user.coverImage });
});

// PUT /api/users/change-password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!user.password) return ApiResponse.badRequest(res, 'No password set (OAuth account)');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) return ApiResponse.badRequest(res, 'Current password is incorrect');
  user.password = newPassword;
  await user.save();
  return ApiResponse.success(res, 'Password changed successfully');
});

// GET /api/users/search
const searchUsers = asyncHandler(async (req, res) => {
  const { q, role, city, state, country, pincode, page = 1, limit = 20 } = req.query;
  const query = { isActive: true, isBanned: false };
  if (role) query.role = role;
  if (q) query.$text = { $search: q };
  if (city) query['location.city'] = new RegExp(city, 'i');
  if (state) query['location.state'] = new RegExp(state, 'i');
  if (country) query['location.country'] = new RegExp(country, 'i');
  if (pincode) query['location.pincode'] = pincode;

  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(query).skip(skip).limit(Number(limit)).select('-__v'),
    User.countDocuments(query),
  ]);

  return ApiResponse.paginated(res, 'Users found', users, {
    page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)),
  });
});

// GET /api/users/nearby
const getNearbyUsers = asyncHandler(async (req, res) => {
  const { lng, lat, maxDistance = 50000, role } = req.query; // maxDistance in meters
  if (!lng || !lat) return ApiResponse.badRequest(res, 'Coordinates required');
  const query = {
    isActive: true,
    'location.coordinates': {
      $near: {
        $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        $maxDistance: Number(maxDistance),
      },
    },
  };
  if (role) query.role = role;
  const users = await User.find(query).limit(50);
  return ApiResponse.success(res, 'Nearby users', users);
});

module.exports = { getUserProfile, updateProfile, updateAvatar, updateCoverImage, changePassword, searchUsers, getNearbyUsers };
