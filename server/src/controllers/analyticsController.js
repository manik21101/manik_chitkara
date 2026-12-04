const Job = require('../models/Job');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const ActivityLog = require('../models/ActivityLog');
const { sendSuccess } = require('../utils/apiResponse');

const getRecruiterAnalytics = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiterId: req.user._id }).select('_id title status').lean();
    const jobIds = jobs.map((j) => j._id);

    const [applicationsPerJob, stageCounts, upcomingInterviewsCount, recentLogs] =
      await Promise.all([
        Application.aggregate([
          { $match: { jobId: { $in: jobIds } } },
          {
            $group: {
              _id: '$jobId',
              totalApplications: { $sum: 1 },
              shortlisted: {
                $sum: { $cond: [{ $eq: ['$status', 'Shortlisted'] }, 1, 0] }
              },
              interviewScheduled: {
                $sum: { $cond: [{ $eq: ['$status', 'Interview Scheduled'] }, 1, 0] }
              },
              selected: {
                $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] }
              },
              rejected: {
                $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] }
              }
            }
          },
          {
            $lookup: {
              from: 'jobs',
              localField: '_id',
              foreignField: '_id',
              as: 'job'
            }
          },
          { $unwind: '$job' },
          {
            $project: {
              jobId: '$_id',
              jobTitle: '$job.title',
              jobStatus: '$job.status',
              totalApplications: 1,
              shortlisted: 1,
              interviewScheduled: 1,
              selected: 1,
              rejected: 1
            }
          },
          { $sort: { totalApplications: -1 } }
        ]),
        Application.aggregate([
          { $match: { jobId: { $in: jobIds } } },
          { $group: { _id: '$status', count: { $sum: 1 } } }
        ]),
        Interview.countDocuments({
          recruiterId: req.user._id,
          status: { $in: ['Scheduled', 'Rescheduled'] },
          date: { $gte: new Date() }
        }),
        ActivityLog.find({ userId: req.user._id }).sort({ timestamp: -1 }).limit(15).lean()
      ]);

    const statusMap = {};
    let totalApplications = 0;
    for (const row of stageCounts) {
      statusMap[row._id] = row.count;
      totalApplications += row.count;
    }

    const selectedCount = statusMap.Selected || 0;
    const selectionRate =
      totalApplications > 0 ? Math.round((selectedCount / totalApplications) * 100) : 0;

    return sendSuccess(res, 200, 'Recruiter analytics fetched.', {
      summary: {
        totalJobs: jobs.length,
        activeJobs: jobs.filter((j) => j.status === 'open').length,
        totalApplications,
        selectedCount,
        selectionRate,
        upcomingInterviewsCount
      },
      funnelByStage: Application.STATUSES.map((stage) => ({
        stage,
        count: statusMap[stage] || 0
      })),
      applicationsPerJob,
      recentActivity: recentLogs
    });
  } catch (err) {
    return next(err);
  }
};

const getMyActivityLogs = async (req, res, next) => {
  try {
    const logs = await ActivityLog.find({ userId: req.user._id })
      .sort({ timestamp: -1 })
      .limit(50)
      .lean();
    return sendSuccess(res, 200, 'Activity logs fetched.', { logs });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getRecruiterAnalytics,
  getMyActivityLogs
};
