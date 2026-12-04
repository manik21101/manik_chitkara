const mongoose = require('mongoose');

const APPLICATION_STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected'
];

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    resume: {
      filename: { type: String, required: true },
      originalName: { type: String, required: true },
      path: { type: String, required: true },
      uploadedAt: { type: Date, default: Date.now }
    },
    coverNote: {
      type: String,
      default: '',
      maxlength: [2000, 'Cover note cannot exceed 2000 characters']
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Applied'
    },
    statusHistory: [
      {
        status: { type: String, enum: APPLICATION_STATUSES, required: true },
        updatedAt: { type: Date, default: Date.now },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        note: { type: String, default: '' }
      }
    ],
    internalNotes: [
      {
        note: { type: String, required: true, trim: true },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        createdAt: { type: Date, default: Date.now }
      }
    ],
    finalDecision: {
      decision: {
        type: String,
        enum: ['Pending', 'Selected', 'Rejected'],
        default: 'Pending'
      },
      decidedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      decidedAt: { type: Date },
      remarks: { type: String, default: '' }
    },
    appliedAt: {
      type: Date,
      default: Date.now
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate applications for the same job by the same candidate
applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });
applicationSchema.index({ candidateId: 1, appliedAt: -1 });
applicationSchema.index({ jobId: 1, status: 1 });

applicationSchema.statics.STATUSES = APPLICATION_STATUSES;

module.exports = mongoose.model('Application', applicationSchema);
