const mongoose = require('mongoose');
const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const CandidateProfile = require('../models/CandidateProfile');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const { calculateJobMatch } = require('../utils/jobMatcher');
const { logActivity } = require('../utils/activityLogger');

const createJob = async (req, res, next) => {
  try {
    const company = await Company.findOne({ recruiterId: req.user._id });
    if (!company) {
      return next(
        new AppError('Please register your company profile before posting a job.', 400)
      );
    }

    if (company.verificationStatus !== 'approved') {
      return next(
        new AppError(
          `Your company verification status is '${company.verificationStatus}'. An admin must approve your company before you can post jobs.`,
          403
        )
      );
    }

    const {
      title,
      description,
      responsibilities,
      qualifications,
      jobType,
      experience,
      salaryRange,
      requiredSkills,
      location,
      deadline,
      vacancyCount
    } = req.body;

    if (!title || !description || !jobType || !experience || !location || !deadline) {
      return next(new AppError('Please complete all required job fields.', 400));
    }

    const parsedDeadline = new Date(deadline);
    if (Number.isNaN(parsedDeadline.getTime()) || parsedDeadline <= new Date()) {
      return next(new AppError('Application deadline must be a valid future date.', 400));
    }

    const minSal = Number(salaryRange?.min);
    const maxSal = Number(salaryRange?.max);
    if (Number.isNaN(minSal) || Number.isNaN(maxSal) || minSal < 0 || maxSal < minSal) {
      return next(
        new AppError('Salary range must have valid non-negative min and max values (max >= min).', 400)
      );
    }

    const skillsArray = Array.isArray(requiredSkills)
      ? requiredSkills.map((s) => String(s).trim()).filter(Boolean)
      : String(requiredSkills || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    if (skillsArray.length === 0) {
      return next(new AppError('Please provide at least one required skill.', 400));
    }

    const job = await Job.create({
      title: String(title).trim(),
      description: String(description).trim(),
      responsibilities: responsibilities ? String(responsibilities).trim() : '',
      qualifications: qualifications ? String(qualifications).trim() : '',
      jobType,
      experience,
      salaryRange: {
        min: minSal,
        max: maxSal,
        currency: salaryRange?.currency || 'INR'
      },
      requiredSkills: skillsArray,
      location: String(location).trim(),
      companyId: company._id,
      recruiterId: req.user._id,
      deadline: parsedDeadline,
      vacancyCount: Number(vacancyCount) || 1,
      status: 'open',
      moderationStatus: 'approved'
    });

    await logActivity({
      userId: req.user._id,
      action: 'JOB_CREATED',
      entityType: 'Job',
      entityId: job._id,
      details: `Posted job: ${job.title}`
    });

    return sendSuccess(res, 201, 'Job posted successfully.', { job });
  } catch (err) {
    return next(err);
  }
};

const listJobs = async (req, res, next) => {
  try {
    const {
      search,
      location,
      jobType,
      experience,
      minSalary,
      maxSalary,
      companyId,
      sort = 'recent',
      page = 1,
      limit = 9
    } = req.query;

    const query = {
      status: 'open',
      moderationStatus: 'approved'
    };

    if (location) {
      query.location = { $regex: String(location).trim(), $options: 'i' };
    }

    if (jobType) {
      query.jobType = jobType;
    }

    if (experience) {
      query.experience = experience;
    }

    if (companyId && mongoose.Types.ObjectId.isValid(companyId)) {
      query.companyId = companyId;
    }

    if (minSalary !== undefined && minSalary !== '') {
      query['salaryRange.max'] = { $gte: Number(minSalary) };
    }

    if (maxSalary !== undefined && maxSalary !== '') {
      query['salaryRange.min'] = { $lte: Number(maxSalary) };
    }

    if (search && String(search).trim()) {
      const term = String(search).trim();
      const matchingCompanies = await Company.find({
        name: { $regex: term, $options: 'i' }
      }).select('_id');
      const companyIds = matchingCompanies.map((c) => c._id);

      query.$or = [
        { title: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
        { requiredSkills: { $elemMatch: { $regex: term, $options: 'i' } } },
        ...(companyIds.length > 0 ? [{ companyId: { $in: companyIds } }] : [])
      ];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'salary_high') sortObj = { 'salaryRange.max': -1, createdAt: -1 };
    else if (sort === 'salary_low') sortObj = { 'salaryRange.min': 1, createdAt: -1 };
    else if (sort === 'deadline') sortObj = { deadline: 1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('companyId', 'name logo location industry verificationStatus')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Job.countDocuments(query)
    ]);

    // Enrich with candidate match info and saved status if logged in as candidate
    let candidateSkills = [];
    let savedJobIds = new Set();
    let appliedJobIds = new Set();

    if (req.user && req.user.role === 'candidate') {
      const [profile, savedDocs, appDocs] = await Promise.all([
        CandidateProfile.findOne({ userId: req.user._id }).select('skills').lean(),
        SavedJob.find({ userId: req.user._id }).select('jobId').lean(),
        Application.find({ candidateId: req.user._id }).select('jobId').lean()
      ]);
      candidateSkills = profile?.skills || [];
      savedJobIds = new Set(savedDocs.map((d) => d.jobId.toString()));
      appliedJobIds = new Set(appDocs.map((a) => a.jobId.toString()));
    }

    const enrichedJobs = jobs.map((job) => ({
      ...job,
      isSaved: savedJobIds.has(job._id.toString()),
      hasApplied: appliedJobIds.has(job._id.toString()),
      matchInfo:
        req.user && req.user.role === 'candidate'
          ? calculateJobMatch(candidateSkills, job.requiredSkills)
          : null
    }));

    return sendSuccess(
      res,
      200,
      'Jobs fetched successfully.',
      { jobs: enrichedJobs },
      {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1
      }
    );
  } catch (err) {
    return next(err);
  }
};

const getMyJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiterId: req.user._id })
      .populate('companyId', 'name logo verificationStatus')
      .sort({ createdAt: -1 })
      .lean();

    const jobIds = jobs.map((j) => j._id);
    const counts = await Application.aggregate([
      { $match: { jobId: { $in: jobIds } } },
      { $group: { _id: '$jobId', count: { $sum: 1 } } }
    ]);

    const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
    const jobsWithCounts = jobs.map((j) => ({
      ...j,
      applicantCount: countMap.get(j._id.toString()) || 0
    }));

    return sendSuccess(res, 200, 'Recruiter jobs fetched.', { jobs: jobsWithCounts });
  } catch (err) {
    return next(err);
  }
};

const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('companyId', 'name description logo industry location website verificationStatus')
      .populate('recruiterId', 'name email')
      .lean();

    if (!job) {
      return next(new AppError('Job not found.', 404));
    }

    if (
      job.moderationStatus === 'removed' &&
      (!req.user ||
        (req.user.role !== 'admin' &&
          job.recruiterId?._id?.toString() !== req.user._id.toString()))
    ) {
      return next(new AppError('This job posting is no longer available.', 404));
    }

    const applicantCount = await Application.countDocuments({ jobId: job._id });

    let matchInfo = null;
    let isSaved = false;
    let hasApplied = false;

    if (req.user && req.user.role === 'candidate') {
      const [profile, saved, existingApp] = await Promise.all([
        CandidateProfile.findOne({ userId: req.user._id }).select('skills').lean(),
        SavedJob.findOne({ userId: req.user._id, jobId: job._id }).lean(),
        Application.findOne({ candidateId: req.user._id, jobId: job._id }).select('_id status').lean()
      ]);
      matchInfo = calculateJobMatch(profile?.skills || [], job.requiredSkills);
      isSaved = Boolean(saved);
      hasApplied = Boolean(existingApp);
    }

    return sendSuccess(res, 200, 'Job details retrieved.', {
      job: {
        ...job,
        applicantCount,
        matchInfo,
        isSaved,
        hasApplied
      }
    });
  } catch (err) {
    return next(err);
  }
};

const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return next(new AppError('Job not found.', 404));
    }

    if (job.recruiterId.toString() !== req.user._id.toString()) {
      return next(new AppError('You are not authorized to modify this job posting.', 403));
    }

    const updatable = [
      'title',
      'description',
      'responsibilities',
      'qualifications',
      'jobType',
      'experience',
      'location',
      'vacancyCount',
      'status'
    ];

    for (const field of updatable) {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    }

    if (req.body.salaryRange) {
      const minSal = Number(req.body.salaryRange.min);
      const maxSal = Number(req.body.salaryRange.max);
      if (Number.isNaN(minSal) || Number.isNaN(maxSal) || minSal < 0 || maxSal < minSal) {
        return next(new AppError('Invalid salary range.', 400));
      }
      job.salaryRange = {
        min: minSal,
        max: maxSal,
        currency: req.body.salaryRange.currency || job.salaryRange.currency || 'INR'
      };
    }

    if (req.body.requiredSkills !== undefined) {
      const skillsArray = Array.isArray(req.body.requiredSkills)
        ? req.body.requiredSkills.map((s) => String(s).trim()).filter(Boolean)
        : String(req.body.requiredSkills)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
      if (skillsArray.length === 0) {
        return next(new AppError('At least one required skill is needed.', 400));
      }
      job.requiredSkills = skillsArray;
    }

    if (req.body.deadline !== undefined) {
      const parsed = new Date(req.body.deadline);
      if (Number.isNaN(parsed.getTime())) {
        return next(new AppError('Invalid deadline date.', 400));
      }
      job.deadline = parsed;
    }

    await job.save();

    await logActivity({
      userId: req.user._id,
      action: 'JOB_UPDATED',
      entityType: 'Job',
      entityId: job._id,
      details: `Updated job: ${job.title} (status: ${job.status})`
    });

    return sendSuccess(res, 200, 'Job updated successfully.', { job });
  } catch (err) {
    return next(err);
  }
};

const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return next(new AppError('Job not found.', 404));
    }

    if (
      req.user.role !== 'admin' &&
      job.recruiterId.toString() !== req.user._id.toString()
    ) {
      return next(new AppError('You are not authorized to delete this job.', 403));
    }

    await SavedJob.deleteMany({ jobId: job._id });
    await Job.deleteOne({ _id: job._id });

    await logActivity({
      userId: req.user._id,
      action: 'JOB_DELETED',
      entityType: 'Job',
      entityId: job._id,
      details: `Deleted job: ${job.title}`
    });

    return sendSuccess(res, 200, 'Job deleted successfully.');
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createJob,
  listJobs,
  getMyJobs,
  getJobById,
  updateJob,
  deleteJob
};
