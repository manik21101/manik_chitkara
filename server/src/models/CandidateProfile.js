const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, required: true, trim: true },
    degree: { type: String, required: true, trim: true },
    fieldOfStudy: { type: String, default: '', trim: true },
    startYear: { type: String, default: '', trim: true },
    endYear: { type: String, default: '', trim: true },
    grade: { type: String, default: '', trim: true }
  },
  { _id: true }
);

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    location: { type: String, default: '', trim: true },
    startDate: { type: String, default: '', trim: true },
    endDate: { type: String, default: '', trim: true },
    current: { type: Boolean, default: false },
    description: { type: String, default: '', trim: true }
  },
  { _id: true }
);

const certificationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    issuer: { type: String, default: '', trim: true },
    issueDate: { type: String, default: '', trim: true },
    credentialUrl: { type: String, default: '', trim: true }
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    techStack: { type: [String], default: [] },
    projectUrl: { type: String, default: '', trim: true }
  },
  { _id: true }
);

const candidateProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    phone: { type: String, default: '', trim: true },
    location: { type: String, default: '', trim: true },
    headline: { type: String, default: '', trim: true },
    bio: { type: String, default: '', trim: true },
    profilePicture: { type: String, default: '' },
    education: { type: [educationSchema], default: [] },
    experience: { type: [experienceSchema], default: [] },
    skills: { type: [String], default: [] },
    certifications: { type: [certificationSchema], default: [] },
    projects: { type: [projectSchema], default: [] },
    achievements: { type: [String], default: [] },
    resume: {
      filename: { type: String, default: '' },
      originalName: { type: String, default: '' },
      path: { type: String, default: '' },
      size: { type: Number, default: 0 },
      uploadedAt: { type: Date }
    },
    profileLinks: {
      linkedin: { type: String, default: '', trim: true },
      github: { type: String, default: '', trim: true },
      portfolio: { type: String, default: '', trim: true }
    },
    completionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  },
  {
    timestamps: true
  }
);

candidateProfileSchema.index({ skills: 1 });

module.exports = mongoose.model('CandidateProfile', candidateProfileSchema);
