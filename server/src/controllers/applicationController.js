const Application = require('../models/Application');
const Job = require('../models/Job');
const CandidateProfile = require('../models/CandidateProfile');
const InterviewFeedback = require('../models/InterviewFeedback');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const { createNotification } = require('../utils/notificationHelper');
const { logActivity } = require('../utils/activityLogger');
const { calculateJobMatch } = require('../utils/jobMatcher');
const { runWithOptionalTransaction } = require('../utils/transactionHelper');

const applyForJob = async (req, res, next) => {
  try {
    const { jobId, coverNote } = req.body;
    if (!jobId) {
      return next(new AppError('jobId is required to apply.', 400));
    }

    const job = await Job.findById(jobId).populate('companyId', 'name');
    if (!job || job.moderationStatus === 'removed') {
      return next(new AppError('Job posting not found.', 404));
    }

    if (job.status !== 'open') {
      return next(new AppError('Applications are closed for this job.', 400));
    }

    if (new Date(job.deadline) < new Date()) {
      return next(new AppError('The application deadline for this job has passed.', 400));
    }

    const existing = await Application.findOne({ jobId: job._id, candidateId: req.user._id });
    if (existing) {
      return next(new AppError('You have already applied for this job.', 409));
    }

    let resumePayload = null;
    if (req.file) {
      resumePayload = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: `/uploads/resumes/${req.file.filename}`,
        uploadedAt: new Date()
      };
    } else {
      const profile = await CandidateProfile.findOne({ userId: req.user._id }).lean();
      if (!profile || !profile.resume || !profile.resume.path) {
        return next(
          new AppError(
            'Please upload a PDF resume or save a resume in your profile before applying.',
            400
          )
        );
      }
      resumePayload = {
        filename: profile.resume.filename,
        originalName: profile.resume.originalName,
        path: profile.resume.path,
        uploadedAt: profile.resume.uploadedAt || new Date()
      };
    }

    const application = await runWithOptionalTransaction(async (session) => {
      const appDoc = {
        jobId: job._id,
        candidateId: req.user._id,
        resume: resumePayload,
        coverNote: coverNote ? String(coverNote).trim() : '',
        status: 'Applied',
        statusHistory: [
          {
            status: 'Applied',
            updatedAt: new Date(),
            updatedBy: req.user._id,
            note: 'Application submitted by candidate'
          }
        ],
        appliedAt: new Date(),
        lastUpdated: new Date()
      };

      const created = session
        ? (await Application.create([appDoc], { session }))[0]
        : await Application.create(appDoc);

      await createNotification({
        userId: job.recruiterId,
        message: `${req.user.name} applied for "${job.title}".`,
        type: 'application',
        relatedEntityId: created._id,
        session
      });

      await createNotification({
        userId: req.user._id,
        message: `Application confirmed for "${job.title}" at ${job.companyId?.name || 'Company'}.`,
        type: 'application',
        relatedEntityId: created._id,
        session
      });

      return created;
    });

    await logActivity({
      userId: req.user._id,
      action: 'APPLICATION_SUBMITTED',
      entityType: 'Application',
      entityId: application._id,
      details: `Applied to ${job.title}`
    });

    return sendSuccess(res, 201, 'Application submitted successfully.', { application });
  } catch (err) {
    return next(err);
  }
};

const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ candidateId: req.user._id })
      .select('-internalNotes')
      .populate({
        path: 'jobId',
        select: 'title location jobType experience salaryRange status deadline companyId',
        populate: { path: 'companyId', select: 'name logo location industry' }
      })
      .sort({ appliedAt: -1 })
      .lean();

    const appIds = applications.map((a) => a._id);
    const sharedFeedback = await InterviewFeedback.find({
      applicationId: { $in: appIds },
      shareWithCandidate: true
    })
      .populate('interviewId', 'roundNumber roundName date')
      .lean();

    const feedbackByApp = new Map();
    for (const fb of sharedFeedback) {
      const key = fb.applicationId.toString();
      if (!feedbackByApp.has(key)) feedbackByApp.set(key, []);
      feedbackByApp.get(key).push(fb);
    }

    const enriched = applications.map((app) => ({
      ...app,
      sharedFeedback: feedbackByApp.get(app._id.toString()) || []
    }));

    return sendSuccess(res, 200, 'Candidate applications fetched.', { applications: enriched });
  } catch (err) {
    return next(err);
  }
};

const getApplicationsByJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { status, skill, experience } = req.query;

    const job = await Job.findById(jobId);
    if (!job) {
      return next(new AppError('Job not found.', 404));
    }

    if (
      req.user.role !== 'admin' &&
      job.recruiterId.toString() !== req.user._id.toString()
    ) {
      return next(new AppError('You are not authorized to view applicants for this job.', 403));
    }

    const filter = { jobId };
    if (status) {
      filter.status = status;
    }

    const applications = await Application.find(filter)
      .populate('candidateId', 'name email status')
      .populate('internalNotes.createdBy', 'name')
      .sort({ appliedAt: -1 })
      .lean();

    const candidateIds = applications.map((a) => a.candidateId?._id).filter(Boolean);
    const profiles = await CandidateProfile.find({ userId: { $in: candidateIds } }).lean();
    const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));

    let results = applications.map((app) => {
      const cid = app.candidateId?._id?.toString();
      const profile = cid ? profileMap.get(cid) || null : null;
      return {
        ...app,
        candidateProfile: profile,
        matchInfo: calculateJobMatch(profile?.skills || [], job.requiredSkills)
      };
    });

    if (skill && String(skill).trim()) {
      const term = String(skill).trim().toLowerCase();
      results = results.filter((item) =>
        (item.candidateProfile?.skills || []).some((s) => s.toLowerCase().includes(term))
      );
    }

    if (experience && String(experience).trim()) {
      const expTerm = String(experience).trim().toLowerCase();
      results = results.filter((item) => {
        const expList = item.candidateProfile?.experience || [];
        if (expTerm === 'experienced') return expList.length > 0;
        if (expTerm === 'fresher') return expList.length === 0;
        return expList.some(
          (e) =>
            (e.title && e.title.toLowerCase().includes(expTerm)) ||
            (e.company && e.company.toLowerCase().includes(expTerm))
        );
      });
    }

    return sendSuccess(res, 200, 'Job applications fetched.', {
      job: {
        _id: job._id,
        title: job.title,
        requiredSkills: job.requiredSkills,
        status: job.status
      },
      applications: results
    });
  } catch (err) {
    return next(err);
  }
};

const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate({
        path: 'jobId',
        populate: { path: 'companyId', select: 'name logo location industry' }
      })
      .populate('candidateId', 'name email')
      .lean();

    if (!application) {
      return next(new AppError('Application not found.', 404));
    }

    const isCandidateOwner =
      application.candidateId?._id?.toString() === req.user._id.toString();
    const isRecruiterOwner =
      application.jobId?.recruiterId?.toString() === req.user._id.toString();

    if (req.user.role !== 'admin' && !isCandidateOwner && !isRecruiterOwner) {
      return next(new AppError('You are not authorized to view this application.', 403));
    }

    if (isCandidateOwner && req.user.role === 'candidate') {
      delete application.internalNotes;
    }

    const profile = await CandidateProfile.findOne({
      userId: application.candidateId?._id
    }).lean();

    return sendSuccess(res, 200, 'Application details fetched.', {
      application: {
        ...application,
        candidateProfile: profile || null
      }
    });
  } catch (err) {
    return next(err);
  }
};

const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, note, finalRemarks } = req.body;
    const validStatuses = Application.STATUSES;

    if (!status || !validStatuses.includes(status)) {
      return next(
        new AppError(`Status must be one of: ${validStatuses.join(', ')}`, 400)
      );
    }

    const application = await Application.findById(req.params.id).populate({
      path: 'jobId',
      select: 'title recruiterId companyId',
      populate: { path: 'companyId', select: 'name' }
    });

    if (!application) {
      return next(new AppError('Application not found.', 404));
    }

    if (application.jobId.recruiterId.toString() !== req.user._id.toString()) {
      return next(
        new AppError('You are not authorized to change the status of this application.', 403)
      );
    }

    await runWithOptionalTransaction(async (session) => {
      application.status = status;
      application.lastUpdated = new Date();
      application.statusHistory.push({
        status,
        updatedAt: new Date(),
        updatedBy: req.user._id,
        note: note ? String(note).trim() : `Status changed to ${status}`
      });

      if (status === 'Selected' || status === 'Rejected') {
        application.finalDecision = {
          decision: status,
          decidedBy: req.user._id,
          decidedAt: new Date(),
          remarks: finalRemarks ? String(finalRemarks).trim() : note || ''
        };
      }

      await application.save(session ? { session } : undefined);

      await createNotification({
        userId: application.candidateId,
        message: `Your application for "${application.jobId.title}" at ${
          application.jobId.companyId?.name || 'Company'
        } is now "${status}".`,
        type: 'status_change',
        relatedEntityId: application._id,
        session
      });
    });

    await logActivity({
      userId: req.user._id,
      action: 'APPLICATION_STATUS_UPDATED',
      entityType: 'Application',
      entityId: application._id,
      details: `Updated status to ${status}`
    });

    return sendSuccess(res, 200, 'Application status updated.', { application });
  } catch (err) {
    return next(err);
  }
};

const addInternalNote = async (req, res, next) => {
  try {
    const { note } = req.body;
    if (!note || !String(note).trim()) {
      return next(new AppError('Note text is required.', 400));
    }

    const application = await Application.findById(req.params.id).populate('jobId', 'recruiterId');
    if (!application) {
      return next(new AppError('Application not found.', 404));
    }

    if (application.jobId.recruiterId.toString() !== req.user._id.toString()) {
      return next(new AppError('You are not authorized to add notes to this application.', 403));
    }

    application.internalNotes.push({
      note: String(note).trim(),
      createdBy: req.user._id,
      createdAt: new Date()
    });
    application.lastUpdated = new Date();
    await application.save();

    const updated = await Application.findById(application._id)
      .select('internalNotes')
      .populate('internalNotes.createdBy', 'name');

    return sendSuccess(res, 200, 'Internal recruiter note added.', {
      internalNotes: updated.internalNotes
    });
  } catch (err) {
    return next(err);
  }
};

const getOfferLetterData = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate({
        path: 'jobId',
        populate: [
          { path: 'companyId', select: 'name location industry website' },
          { path: 'recruiterId', select: 'name email' }
        ]
      })
      .populate('candidateId', 'name email')
      .lean();

    if (!application) {
      return next(new AppError('Application not found.', 404));
    }

    const isCandidate = application.candidateId?._id?.toString() === req.user._id.toString();
    const isRecruiter =
      application.jobId?.recruiterId?._id?.toString() === req.user._id.toString();

    if (!isCandidate && !isRecruiter && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to access this offer letter.', 403));
    }

    if (application.status !== 'Selected') {
      return next(
        new AppError('Offer letter can only be generated for Selected candidates.', 400)
      );
    }

    const offer = {
      referenceNumber: `HS-OFFER-${application._id.toString().slice(-6).toUpperCase()}`,
      issueDate: application.finalDecision?.decidedAt || application.lastUpdated || new Date(),
      candidateName: application.candidateId.name,
      candidateEmail: application.candidateId.email,
      roleTitle: application.jobId.title,
      jobType: application.jobId.jobType,
      location: application.jobId.location,
      salaryRange: application.jobId.salaryRange,
      company: application.jobId.companyId,
      recruiter: application.jobId.recruiterId,
      remarks: application.finalDecision?.remarks || ''
    };

    return sendSuccess(res, 200, 'Offer letter generated.', { offer });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  getApplicationsByJob,
  getApplicationById,
  updateApplicationStatus,
  addInternalNote,
  getOfferLetterData
};
