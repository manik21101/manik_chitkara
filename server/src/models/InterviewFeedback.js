const mongoose = require('mongoose');

const interviewFeedbackSchema = new mongoose.Schema(
  {
    interviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Interview',
      required: true
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true
    },
    interviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    interviewerName: {
      type: String,
      required: true,
      trim: true
    },
    ratings: {
      technicalKnowledge: {
        type: Number,
        required: true,
        min: [0, 'Technical Knowledge minimum is 0'],
        max: [30, 'Technical Knowledge maximum is 30']
      },
      problemSolving: {
        type: Number,
        required: true,
        min: [0, 'Problem Solving minimum is 0'],
        max: [25, 'Problem Solving maximum is 25']
      },
      communication: {
        type: Number,
        required: true,
        min: [0, 'Communication minimum is 0'],
        max: [20, 'Communication maximum is 20']
      },
      practicalSkills: {
        type: Number,
        required: true,
        min: [0, 'Practical Skills minimum is 0'],
        max: [15, 'Practical Skills maximum is 15']
      },
      confidenceApproach: {
        type: Number,
        required: true,
        min: [0, 'Confidence & Approach minimum is 0'],
        max: [10, 'Confidence & Approach maximum is 10']
      }
    },
    totalScore: {
      type: Number,
      min: 0,
      max: 100
    },
    comments: {
      type: String,
      required: [true, 'Interview remarks are required'],
      trim: true
    },
    recommendation: {
      type: String,
      enum: ['Strong Hire', 'Hire', 'Hold', 'No Hire'],
      required: true
    },
    shareWithCandidate: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

interviewFeedbackSchema.pre('save', function calculateTotal(next) {
  if (this.ratings) {
    this.totalScore =
      Number(this.ratings.technicalKnowledge || 0) +
      Number(this.ratings.problemSolving || 0) +
      Number(this.ratings.communication || 0) +
      Number(this.ratings.practicalSkills || 0) +
      Number(this.ratings.confidenceApproach || 0);
  }
  next();
});

interviewFeedbackSchema.index({ interviewId: 1, interviewerId: 1 }, { unique: true });
interviewFeedbackSchema.index({ applicationId: 1 });

module.exports = mongoose.model('InterviewFeedback', interviewFeedbackSchema);
