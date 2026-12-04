const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters']
    },
    description: {
      type: String,
      required: [true, 'Company description is required'],
      trim: true,
      maxlength: [3000, 'Description cannot exceed 3000 characters']
    },
    logo: {
      type: String,
      default: ''
    },
    industry: {
      type: String,
      required: [true, 'Industry is required'],
      trim: true
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true
    },
    website: {
      type: String,
      trim: true,
      default: ''
    },
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    verificationRemarks: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

companySchema.index({ name: 'text', industry: 'text', location: 'text' });
companySchema.index({ verificationStatus: 1 });

module.exports = mongoose.model('Company', companySchema);
