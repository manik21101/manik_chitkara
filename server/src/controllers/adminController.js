const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const Report = require('../models/Report');
const ActivityLog = require('../models/ActivityLog');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const { createNotification } = require('../utils/notificationHelper');
const { logActivity } = require('../utils/activityLogger');

const getPlatformAnalytics = async (req, res, next) => {
  try {
    const [
      usersByRole,
      companiesByVerification,
      jobsByStatus,
      applicationsByStage,
      totalInterviews,
      pendingReports
    ] = await Promise.all([
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      Company.aggregate([{ $group: { _id: '$verificationStatus', count: { $sum: 1 } } }]),
      Job.aggregate([
        {
          $group: {
            _id: { status: '$status', moderationStatus: '$moderationStatus' },
            count: { $sum: 1 }
          }
        }
      ]),
      Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Interview.countDocuments(),
      Report.countDocuments({ status: 'pending' })
    ]);

    const roleCounts = Object.fromEntries(usersByRole.map((r) => [r._id, r.count]));
    const companyCounts = Object.fromEntries(
      companiesByVerification.map((c) => [c._id, c.count])
    );
    const stageCounts = Object.fromEntries(applicationsByStage.map((a) => [a._id, a.count]));

    const totalUsers = usersByRole.reduce((sum, r) => sum + r.count, 0);
    const totalCompanies = companiesByVerification.reduce((sum, c) => sum + c.count, 0);
    const totalJobs = jobsByStatus.reduce((sum, j) => sum + j.count, 0);
    const totalApplications = applicationsByStage.reduce((sum, a) => sum + a.count, 0);

    return sendSuccess(res, 200, 'Platform analytics fetched.', {
      totals: {
        users: totalUsers,
        candidates: roleCounts.candidate || 0,
        recruiters: roleCounts.recruiter || 0,
        admins: roleCounts.admin || 0,
        companies: totalCompanies,
        pendingCompanies: companyCounts.pending || 0,
        approvedCompanies: companyCounts.approved || 0,
        jobs: totalJobs,
        applications: totalApplications,
        interviews: totalInterviews,
        pendingReports
      },
      applicationFunnel: Application.STATUSES.map((stage) => ({
        stage,
        count: stageCounts[stage] || 0
      })),
      jobsBreakdown: jobsByStatus
    });
  } catch (err) {
    return next(err);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const { role, status, search } = req.query;
    const query = {};
    if (role) query.role = role;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: String(search).trim(), $options: 'i' } },
        { email: { $regex: String(search).trim(), $options: 'i' } }
      ];
    }

    const users = await User.find(query).sort({ createdAt: -1 }).lean();
    return sendSuccess(res, 200, 'Users fetched.', { users });
  } catch (err) {
    return next(err);
  }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status || !['active', 'suspended', 'deactivated'].includes(status)) {
      return next(new AppError('Status must be active, suspended, or deactivated.', 400));
    }

    if (req.params.id === req.user._id.toString()) {
      return next(new AppError('Admins cannot suspend or deactivate their own account here.', 400));
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!user) {
      return next(new AppError('User not found.', 404));
    }

    await logActivity({
      userId: req.user._id,
      action: 'ADMIN_USER_STATUS_UPDATED',
      entityType: 'User',
      entityId: user._id,
      details: `Set ${user.email} status to ${status}`
    });

    return sendSuccess(res, 200, `User status updated to ${status}.`, { user });
  } catch (err) {
    return next(err);
  }
};

const listCompanies = async (req, res, next) => {
  try {
    const { verificationStatus } = req.query;
    const query = {};
    if (verificationStatus) query.verificationStatus = verificationStatus;

    const companies = await Company.find(query)
      .populate('recruiterId', 'name email status')
      .sort({ createdAt: -1 })
      .lean();

    return sendSuccess(res, 200, 'Companies fetched.', { companies });
  } catch (err) {
    return next(err);
  }
};

const verifyCompany = async (req, res, next) => {
  try {
    const { verificationStatus, remarks } = req.body;
    if (!verificationStatus || !['approved', 'rejected', 'pending'].includes(verificationStatus)) {
      return next(new AppError('verificationStatus must be approved, rejected, or pending.', 400));
    }

    const company = await Company.findById(req.params.id);
    if (!company) {
      return next(new AppError('Company not found.', 404));
    }

    company.verificationStatus = verificationStatus;
    company.verificationRemarks = remarks ? String(remarks).trim() : '';
    await company.save();

    await createNotification({
      userId: company.recruiterId,
      message: `Your company "${company.name}" verification status has been updated to "${verificationStatus}".`,
      type: 'company_verification',
      relatedEntityId: company._id
    });

    await logActivity({
      userId: req.user._id,
      action: 'COMPANY_VERIFICATION_UPDATED',
      entityType: 'Company',
      entityId: company._id,
      details: `${company.name} marked as ${verificationStatus}`
    });

    return sendSuccess(res, 200, `Company marked as ${verificationStatus}.`, { company });
  } catch (err) {
    return next(err);
  }
};

const listAllJobs = async (req, res, next) => {
  try {
    const { moderationStatus, status } = req.query;
    const query = {};
    if (moderationStatus) query.moderationStatus = moderationStatus;
    if (status) query.status = status;

    const jobs = await Job.find(query)
      .populate('companyId', 'name verificationStatus')
      .populate('recruiterId', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    return sendSuccess(res, 200, 'All platform jobs fetched.', { jobs });
  } catch (err) {
    return next(err);
  }
};

const moderateJob = async (req, res, next) => {
  try {
    const { moderationStatus, status } = req.body;
    const job = await Job.findById(req.params.id);
    if (!job) {
      return next(new AppError('Job not found.', 404));
    }

    if (moderationStatus && ['approved', 'pending', 'removed'].includes(moderationStatus)) {
      job.moderationStatus = moderationStatus;
    }
    if (status && ['open', 'closed'].includes(status)) {
      job.status = status;
    }
    await job.save();

    await createNotification({
      userId: job.recruiterId,
      message: `Admin updated moderation status for job "${job.title}" to "${job.moderationStatus}".`,
      type: 'moderation',
      relatedEntityId: job._id
    });

    await logActivity({
      userId: req.user._id,
      action: 'JOB_MODERATED',
      entityType: 'Job',
      entityId: job._id,
      details: `Job "${job.title}" moderation=${job.moderationStatus}, status=${job.status}`
    });

    return sendSuccess(res, 200, 'Job moderation updated.', { job });
  } catch (err) {
    return next(err);
  }
};

const listReports = async (req, res, next) => {
  try {
    const reports = await Report.find()
      .populate('reporterId', 'name email role')
      .sort({ createdAt: -1 })
      .lean();

    return sendSuccess(res, 200, 'Reports fetched.', { reports });
  } catch (err) {
    return next(err);
  }
};

const updateReport = async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;
    if (!status || !['pending', 'reviewed', 'resolved', 'dismissed'].includes(status)) {
      return next(new AppError('Invalid report status.', 400));
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      {
        status,
        adminNotes: adminNotes !== undefined ? String(adminNotes).trim() : undefined
      },
      { new: true }
    );

    if (!report) {
      return next(new AppError('Report not found.', 404));
    }

    await logActivity({
      userId: req.user._id,
      action: 'REPORT_REVIEWED',
      entityType: 'Report',
      entityId: report._id,
      details: `Report marked as ${status}`
    });

    return sendSuccess(res, 200, 'Report updated.', { report });
  } catch (err) {
    return next(err);
  }
};

const listActivityLogs = async (req, res, next) => {
  try {
    const logs = await ActivityLog.find()
      .populate('userId', 'name email role')
      .sort({ timestamp: -1 })
      .limit(100)
      .lean();

    return sendSuccess(res, 200, 'Platform activity logs fetched.', { logs });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getPlatformAnalytics,
  listUsers,
  updateUserStatus,
  listCompanies,
  verifyCompany,
  listAllJobs,
  moderateJob,
  listReports,
  updateReport,
  listActivityLogs
};
