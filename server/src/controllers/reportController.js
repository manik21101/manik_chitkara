const Report = require('../models/Report');
const Job = require('../models/Job');
const User = require('../models/User');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const { logActivity } = require('../utils/activityLogger');

const createReport = async (req, res, next) => {
  try {
    const { entityType, entityId, reason, description } = req.body;

    if (!entityType || !['job', 'user'].includes(entityType) || !entityId || !reason) {
      return next(
        new AppError('entityType (job or user), entityId, and reason are required.', 400)
      );
    }

    if (entityType === 'job') {
      const jobExists = await Job.exists({ _id: entityId });
      if (!jobExists) return next(new AppError('Reported job not found.', 404));
    } else {
      const userExists = await User.exists({ _id: entityId });
      if (!userExists) return next(new AppError('Reported user not found.', 404));
    }

    const report = await Report.create({
      reporterId: req.user._id,
      entityType,
      entityId,
      reason: String(reason).trim(),
      description: description ? String(description).trim() : '',
      status: 'pending'
    });

    await logActivity({
      userId: req.user._id,
      action: 'REPORT_SUBMITTED',
      entityType: 'Report',
      entityId: report._id,
      details: `Reported ${entityType}: ${reason}`
    });

    return sendSuccess(res, 201, 'Report submitted for admin review.', { report });
  } catch (err) {
    return next(err);
  }
};

module.exports = { createReport };
