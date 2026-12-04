const SavedJob = require('../models/SavedJob');
const Job = require('../models/Job');
const CandidateProfile = require('../models/CandidateProfile');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const { calculateJobMatch } = require('../utils/jobMatcher');

const saveJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const job = await Job.findById(jobId);
    if (!job || job.moderationStatus === 'removed') {
      return next(new AppError('Job not found.', 404));
    }

    const existing = await SavedJob.findOne({ userId: req.user._id, jobId });
    if (existing) {
      return sendSuccess(res, 200, 'Job is already in your wishlist.', { savedJob: existing });
    }

    const savedJob = await SavedJob.create({ userId: req.user._id, jobId });
    return sendSuccess(res, 201, 'Job saved to wishlist.', { savedJob });
  } catch (err) {
    return next(err);
  }
};

const removeSavedJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    await SavedJob.deleteOne({ userId: req.user._id, jobId });
    return sendSuccess(res, 200, 'Job removed from wishlist.');
  } catch (err) {
    return next(err);
  }
};

const getSavedJobs = async (req, res, next) => {
  try {
    const [savedDocs, profile] = await Promise.all([
      SavedJob.find({ userId: req.user._id })
        .populate({
          path: 'jobId',
          populate: { path: 'companyId', select: 'name logo location industry' }
        })
        .sort({ createdAt: -1 })
        .lean(),
      CandidateProfile.findOne({ userId: req.user._id }).select('skills').lean()
    ]);

    const candidateSkills = profile?.skills || [];
    const savedJobs = savedDocs
      .filter((doc) => doc.jobId && doc.jobId.moderationStatus !== 'removed')
      .map((doc) => ({
        _id: doc._id,
        savedAt: doc.createdAt,
        job: {
          ...doc.jobId,
          isSaved: true,
          matchInfo: calculateJobMatch(candidateSkills, doc.jobId.requiredSkills)
        }
      }));

    return sendSuccess(res, 200, 'Saved jobs fetched.', { savedJobs });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  saveJob,
  removeSavedJob,
  getSavedJobs
};
