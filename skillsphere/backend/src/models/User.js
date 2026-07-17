const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, minlength: 8, select: false },
    role: {
      type: String,
      enum: ["freelancer", "client", "admin"],
      default: "client",
    },
    avatar: { type: String, default: "" },
    coverImage: { type: String, default: "" },
    phone: { type: String, default: "" },
    bio: { type: String, maxlength: 1000, default: "" },

    // Location (Hyperlocal)
    location: {
      address: { type: String, default: "" },
      city: { type: String, default: "" },
      state: { type: String, default: "" },
      country: { type: String, default: "" },
      pincode: { type: String, default: "" },
      coordinates: {
        type: { type: String, enum: ["Point"], default: "Point" },
        coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
      },
    },

    // Auth
    googleId: { type: String, sparse: true },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    refreshTokens: [{ type: String, select: false }],

    // Status
    isActive: { type: Boolean, default: true },
    isBanned: { type: Boolean, default: false },
    banReason: { type: String, default: "" },
    lastSeen: { type: Date, default: Date.now },
    isOnline: { type: Boolean, default: false },

    // Notifications preferences
    notificationPreferences: {
      email: { type: Boolean, default: true },
      inApp: { type: Boolean, default: true },
      newMessage: { type: Boolean, default: true },
      proposalUpdates: { type: Boolean, default: true },
      paymentUpdates: { type: Boolean, default: true },
    },
  },
  { timestamps: true },
);

// Geo index for hyperlocal search
// Indexes
userSchema.index({ "location.coordinates": "2dsphere" });
userSchema.index({ role: 1 });
userSchema.index({
  "location.city": 1,
  "location.state": 1,
  "location.country": 1,
});
// Hash password before save
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  if (this.password) {
    this.password = await bcrypt.hash(this.password, 12);
  }
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Remove sensitive fields from JSON output
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  delete user.refreshTokens;
  delete user.emailVerificationToken;
  delete user.passwordResetToken;
  return user;
};

module.exports = mongoose.model("User", userSchema);
