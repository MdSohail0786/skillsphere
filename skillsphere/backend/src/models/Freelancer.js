const mongoose = require('mongoose');

const freelancerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    skills: [{ name: String, level: { type: String, enum: ['beginner', 'intermediate', 'expert'] } }],
    hourlyRate: { type: Number, min: 0 },
    availability: { type: String, enum: ['available', 'busy', 'not_available'], default: 'available' },
    experience: [
      {
        company: { type: String },
        title: { type: String },
        description: { type: String },
        startDate: { type: Date },
        endDate: { type: Date },
        isCurrent: { type: Boolean, default: false },
      },
    ],
    education: [
      {
        institution: { type: String },
        degree: { type: String },
        field: { type: String },
        startYear: { type: Number },
        endYear: { type: Number },
      },
    ],
    portfolio: [
      {
        title: { type: String },
        description: { type: String },
        images: [String],
        video: { type: String },
        githubLink: { type: String },
        liveLink: { type: String },
        tags: [String],
        createdAt: { type: Date, default: Date.now },
      },
    ],
    languages: [{ name: String, proficiency: { type: String, enum: ['basic', 'conversational', 'fluent', 'native'] } }],
    certifications: [{ name: String, issuer: String, year: Number, link: String }],
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalReviews: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    completedProjects: { type: Number, default: 0 },
    activeProjects: { type: Number, default: 0 },
    responseTime: { type: String, default: 'within a day' },
    memberSince: { type: Date, default: Date.now },
    isVerifiedFreelancer: { type: Boolean, default: false },
    badges: [{ type: String }],
    socialLinks: {
      linkedin: { type: String },
      github: { type: String },
      website: { type: String },
      twitter: { type: String },
    },
  },
  { timestamps: true }
);

// Compound index for hyperlocal search (joins via User.location)
freelancerSchema.index({ rating: -1, totalReviews: -1 });
freelancerSchema.index({ 'skills.name': 1 });
freelancerSchema.index({ hourlyRate: 1 });
freelancerSchema.index({ availability: 1 });

module.exports = mongoose.model('Freelancer', freelancerSchema);
