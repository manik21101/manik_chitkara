const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true
    },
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
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    roundNumber: {
      type: Number,
      default: 1,
      min: 1
    },
    roundName: {
      type: String,
      default: 'Technical Round',
      trim: true
    },
    interviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    interviewerName: {
      type: String,
      required: [true, 'Interviewer name is required'],
      trim: true
    },
    interviewerEmail: {
      type: String,
      default: '',
      trim: true
    },
    date: {
      type: Date,
      required: [true, 'Interview date is required']
    },
    time: {
      type: String,
      required: [true, 'Interview time is required'],
      trim: true
    },
    interviewType: {
      type: String,
      enum: ['Online', 'In-Person', 'Phone'],
      default: 'Online',
      required: true
    },
    meetingLink: {
      type: String,
      required: [true, 'Meeting link or location is required'],
      trim: true
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Rescheduled', 'Completed', 'Cancelled'],
      default: 'Scheduled'
    },
    notes: {
      type: String,
      default: '',
      trim: true
    }
  },
  {
    timestamps: true
  }
);

interviewSchema.index({ applicationId: 1, roundNumber: 1 });
interviewSchema.index({ candidateId: 1, date: 1 });
interviewSchema.index({ recruiterId: 1, date: 1 });

module.exports = mongoose.model('Interview', interviewSchema);
