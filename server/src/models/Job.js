const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [150, 'Job title cannot exceed 150 characters']
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true
    },
    responsibilities: {
      type: String,
      default: '',
      trim: true
    },
    qualifications: {
      type: String,
      default: '',
      trim: true
    },
    jobType: {
      type: String,
      enum: ['Full-Time', 'Part-Time', 'Internship', 'Contract', 'Remote'],
      required: [true, 'Job type is required']
    },
    experience: {
      type: String,
      enum: ['Entry Level', '1-3 Years', '3-5 Years', '5+ Years'],
      required: [true, 'Experience level is required']
    },
    salaryRange: {
      min: {
        type: Number,
        required: [true, 'Minimum salary is required'],
        min: [0, 'Minimum salary cannot be negative']
      },
      max: {
        type: Number,
        required: [true, 'Maximum salary is required'],
        min: [0, 'Maximum salary cannot be negative']
      },
      currency: {
        type: String,
        default: 'INR'
      }
    },
    requiredSkills: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one required skill must be specified'
      }
    },
    location: {
      type: String,
      required: [true, 'Job location is required'],
      trim: true
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true
    },
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    deadline: {
      type: Date,
      required: [true, 'Application deadline is required']
    },
    vacancyCount: {
      type: Number,
      default: 1,
      min: [1, 'Vacancy count must be at least 1']
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open'
    },
    moderationStatus: {
      type: String,
      enum: ['approved', 'pending', 'removed'],
      default: 'approved'
    }
  },
  {
    timestamps: true
  }
);

jobSchema.index({ title: 'text', description: 'text', requiredSkills: 'text', location: 'text' });
jobSchema.index({ companyId: 1, status: 1, moderationStatus: 1 });
jobSchema.index({ location: 1, jobType: 1, experience: 1 });
jobSchema.index({ createdAt: -1 });
jobSchema.index({ recruiterId: 1 });

module.exports = mongoose.model('Job', jobSchema);
