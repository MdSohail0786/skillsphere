const crypto = require('crypto');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/apiResponse');
const {
  generateAccessToken, generateRefreshToken, verifyRefreshToken,
  generateCryptoToken, hashToken, setRefreshTokenCookie, clearRefreshTokenCookie,
} = require('../utils/tokenUtils');
const { sendEmail, emailTemplates } = require('../utils/email');

// POST /api/auth/signup
const signup = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email });
  if (existing) return ApiResponse.badRequest(res, 'Email already registered');

  const verifyToken = generateCryptoToken();
  const user = await User.create({
    name, email, password,
    role: role === 'freelancer' ? 'freelancer' : 'client',
    emailVerificationToken: hashToken(verifyToken),
    emailVerificationExpires: Date.now() + 24 * 60 * 60 * 1000,
  });

  const verifyLink = `${process.env.CLIENT_URL}/verify-email?token=${verifyToken}`;
  const tmpl = emailTemplates.verification(name, verifyLink);
  await sendEmail({ to: email, ...tmpl });

  return ApiResponse.created(res, 'Registration successful. Please verify your email.', {
    userId: user._id,
  });
});

// POST /api/auth/verify-email
const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body;
  if (!token) return ApiResponse.badRequest(res, 'Token required');

  const hashed = hashToken(token);
  const user = await User.findOne({
    emailVerificationToken: hashed,
    emailVerificationExpires: { $gt: Date.now() },
  }).select('+emailVerificationToken +emailVerificationExpires');

  if (!user) return ApiResponse.badRequest(res, 'Invalid or expired verification token');

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  return ApiResponse.success(res, 'Email verified successfully');
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password +refreshTokens');
  if (!user || !user.password) return ApiResponse.unauthorized(res, 'Invalid credentials');
  if (!user.isEmailVerified) return ApiResponse.unauthorized(res, 'Please verify your email first');
  if (user.isBanned) return ApiResponse.forbidden(res, 'Account suspended: ' + user.banReason);

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return ApiResponse.unauthorized(res, 'Invalid credentials');

  const payload = { userId: user._id, role: user.role };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  user.refreshTokens = [...(user.refreshTokens || []).slice(-4), hashToken(refreshToken)];
  user.lastSeen = new Date();
  user.isOnline = true;
  await user.save();

  setRefreshTokenCookie(res, refreshToken);

  return ApiResponse.success(res, 'Login successful', {
    accessToken,
    user: user.toJSON(),
  });
});

// POST /api/auth/refresh
const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) return ApiResponse.unauthorized(res, 'Refresh token required');

  let decoded;
  try { decoded = verifyRefreshToken(token); }
  catch { return ApiResponse.unauthorized(res, 'Invalid refresh token'); }

  const user = await User.findById(decoded.userId).select('+refreshTokens');
  if (!user) return ApiResponse.unauthorized(res, 'User not found');

  const hashed = hashToken(token);
  if (!user.refreshTokens?.includes(hashed)) {
    return ApiResponse.unauthorized(res, 'Refresh token reuse detected');
  }

  const newAccessToken = generateAccessToken({ userId: user._id, role: user.role });
  const newRefreshToken = generateRefreshToken({ userId: user._id, role: user.role });

  user.refreshTokens = user.refreshTokens.filter(t => t !== hashed);
  user.refreshTokens.push(hashToken(newRefreshToken));
  await user.save();

  setRefreshTokenCookie(res, newRefreshToken);
  return ApiResponse.success(res, 'Token refreshed', { accessToken: newAccessToken });
});

// POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (token) {
    const user = await User.findById(req.user._id).select('+refreshTokens');
    if (user) {
      user.refreshTokens = (user.refreshTokens || []).filter(t => t !== hashToken(token));
      user.isOnline = false;
      user.lastSeen = new Date();
      await user.save();
    }
  }
  clearRefreshTokenCookie(res);
  return ApiResponse.success(res, 'Logged out successfully');
});

// POST /api/auth/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  // Always return success to prevent email enumeration
  if (!user) return ApiResponse.success(res, 'If that email exists, a reset link has been sent');

  const resetToken = generateCryptoToken();
  user.passwordResetToken = hashToken(resetToken);
  user.passwordResetExpires = Date.now() + 60 * 60 * 1000; // 1 hour
  await user.save();

  const resetLink = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;
  const tmpl = emailTemplates.passwordReset(user.name, resetLink);
  await sendEmail({ to: email, ...tmpl });

  return ApiResponse.success(res, 'If that email exists, a reset link has been sent');
});

// POST /api/auth/reset-password
const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) return ApiResponse.badRequest(res, 'Token and password required');

  const hashed = hashToken(token);
  const user = await User.findOne({
    passwordResetToken: hashed,
    passwordResetExpires: { $gt: Date.now() },
  }).select('+passwordResetToken +passwordResetExpires +refreshTokens');

  if (!user) return ApiResponse.badRequest(res, 'Invalid or expired reset token');

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.refreshTokens = [];
  await user.save();

  clearRefreshTokenCookie(res);
  return ApiResponse.success(res, 'Password reset successfully. Please login.');
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  return ApiResponse.success(res, 'User profile', user);
});

// Google OAuth callback handler
const googleCallback = asyncHandler(async (req, res) => {
  const user = req.user;
  const payload = { userId: user._id, role: user.role };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  const dbUser = await User.findById(user._id).select('+refreshTokens');
  dbUser.refreshTokens = [...(dbUser.refreshTokens || []).slice(-4), hashToken(refreshToken)];
  await dbUser.save();

  setRefreshTokenCookie(res, refreshToken);
  res.redirect(`${process.env.CLIENT_URL}/oauth/callback?token=${accessToken}`);
});

module.exports = { signup, verifyEmail, login, refreshToken, logout, forgotPassword, resetPassword, getMe, googleCallback };
