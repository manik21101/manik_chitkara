const Interview = require('../models/Interview');
const Application = require('../models/Application');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const { createNotification } = require('../utils/notificationHelper');
const { logActivity } = require('../utils/activityLogger');
const { generateInterviewIcs, buildGoogleCalendarUrl } = require('../utils/icsGenerator');
const { runWithOptionalTransaction } = require('../utils/transactionHelper');

const validateFutureDateTime = (dateStr, timeStr) => {
  const dateObj = new Date(dateStr);
  if (Number.isNaN(dateObj.getTime())) {
    return { valid: false, message: 'Please provide a valid interview date.' };
  }
  const [hh, mm] = String(timeStr || '').split(':').map(Number);
  if (Number.isNaN(hh) || Number.isNaN(mm)) {
    return { valid: false, message: 'Please provide a valid interview time (HH:MM).' };
  }
  const combined = new Date(dateObj);
  combined.setHours(hh, mm, 0, 0);
  if (combined <= new Date()) {
    return { valid: false, message: 'Interview date and time must be in the future.' };
  }
  return { valid: true, dateObj };
};

const scheduleInterview = async (req, res, next) => {
  try {
    const {
      applicationId,
      roundNumber,
      roundName,
      interviewerName,
      interviewerEmail,
      date,
      time,
      interviewType,
      meetingLink,
      notes
    } = req.body;

    if (!applicationId || !interviewerName || !date || !time || !interviewType || !meetingLink) {
      return next(
        new AppError(
          'applicationId, interviewerName, date, time, interviewType, and meetingLink are required.',
          400
        )
      );
    }

    const dtCheck = validateFutureDateTime(date, time);
    if (!dtCheck.valid) {
      return next(new AppError(dtCheck.message, 400));
    }

    const application = await Application.findById(applicationId).populate({
      path: 'jobId',
      select: 'title recruiterId companyId',
      populate: { path: 'companyId', select: 'name' }
    });

    if (!application) {
      return next(new AppError('Application not found.', 404));
    }

    if (application.jobId.recruiterId.toString() !== req.user._id.toString()) {
      return next(
        new AppError('You are not authorized to schedule interviews for this application.', 403)
      );
    }

    const existingCount = await Interview.countDocuments({ applicationId });

    const interview = await runWithOptionalTransaction(async (session) => {
      const doc = {
        applicationId: application._id,
        jobId: application.jobId._id,
        candidateId: application.candidateId,
        recruiterId: req.user._id,
        roundNumber: Number(roundNumber) || existingCount + 1,
        roundName: roundName ? String(roundName).trim() : `Round ${existingCount + 1}`,
        interviewerId: req.user._id,
        interviewerName: String(interviewerName).trim(),
        interviewerEmail: interviewerEmail ? String(interviewerEmail).trim() : '',
        date: dtCheck.dateObj,
        time: String(time).trim(),
        interviewType,
        meetingLink: String(meetingLink).trim(),
        status: 'Scheduled',
        notes: notes ? String(notes).trim() : ''
      };

      const created = session
        ? (await Interview.create([doc], { session }))[0]
        : await Interview.create(doc);

      if (application.status !== 'Interview Scheduled') {
        application.status = 'Interview Scheduled';
        application.lastUpdated = new Date();
        application.statusHistory.push({
          status: 'Interview Scheduled',
          updatedAt: new Date(),
          updatedBy: req.user._id,
          note: `${created.roundName} scheduled for ${date} at ${time}`
        });
        await application.save(session ? { session } : undefined);
      }

      await createNotification({
        userId: application.candidateId,
        message: `Interview scheduled (${created.roundName}) for "${application.jobId.title}" on ${new Date(
          date
        ).toLocaleDateString()} at ${time}.`,
        type: 'interview',
        relatedEntityId: created._id,
        session
      });

      return created;
    });

    await logActivity({
      userId: req.user._id,
      action: 'INTERVIEW_SCHEDULED',
      entityType: 'Interview',
      entityId: interview._id,
      details: `Scheduled ${interview.roundName} for ${application.jobId.title}`
    });

    return sendSuccess(res, 201, 'Interview scheduled successfully.', { interview });
  } catch (err) {
    return next(err);
  }
};

const getMyInterviews = async (req, res, next) => {
  try {
    const query =
      req.user.role === 'candidate'
        ? { candidateId: req.user._id }
        : { recruiterId: req.user._id };

    const interviews = await Interview.find(query)
      .populate({
        path: 'jobId',
        select: 'title location companyId',
        populate: { path: 'companyId', select: 'name logo' }
      })
      .populate('candidateId', 'name email')
      .populate('applicationId', 'status')
      .sort({ date: 1, time: 1 })
      .lean();

    const enriched = interviews.map((item) => ({
      ...item,
      googleCalendarUrl: buildGoogleCalendarUrl({
        interview: item,
        jobTitle: item.jobId?.title || 'Role',
        companyName: item.jobId?.companyId?.name || 'Company'
      })
    }));

    return sendSuccess(res, 200, 'Interviews fetched successfully.', { interviews: enriched });
  } catch (err) {
    return next(err);
  }
};

const getInterviewsByApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.applicationId).populate(
      'jobId',
      'recruiterId'
    );
    if (!application) {
      return next(new AppError('Application not found.', 404));
    }

    const isCandidate = application.candidateId.toString() === req.user._id.toString();
    const isRecruiter = application.jobId.recruiterId.toString() === req.user._id.toString();
    if (!isCandidate && !isRecruiter && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to view interviews for this application.', 403));
    }

    const interviews = await Interview.find({ applicationId: application._id })
      .sort({ roundNumber: 1, date: 1 })
      .lean();

    return sendSuccess(res, 200, 'Application interviews fetched.', { interviews });
  } catch (err) {
    return next(err);
  }
};

const updateInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id).populate('jobId', 'title');
    if (!interview) {
      return next(new AppError('Interview not found.', 404));
    }

    if (interview.recruiterId.toString() !== req.user._id.toString()) {
      return next(new AppError('You are not authorized to update this interview.', 403));
    }

    const { date, time, interviewType, meetingLink, status, interviewerName, roundName, notes } =
      req.body;

    if (date !== undefined || time !== undefined) {
      const checkDate = date || interview.date;
      const checkTime = time || interview.time;
      if (status !== 'Cancelled' && status !== 'Completed') {
        const dtCheck = validateFutureDateTime(checkDate, checkTime);
        if (!dtCheck.valid) {
          return next(new AppError(dtCheck.message, 400));
        }
        interview.date = dtCheck.dateObj;
      }
      if (time) interview.time = String(time).trim();
    }

    if (interviewType) interview.interviewType = interviewType;
    if (meetingLink) interview.meetingLink = String(meetingLink).trim();
    if (interviewerName) interview.interviewerName = String(interviewerName).trim();
    if (roundName) interview.roundName = String(roundName).trim();
    if (notes !== undefined) interview.notes = String(notes).trim();

    if (status && ['Scheduled', 'Rescheduled', 'Completed', 'Cancelled'].includes(status)) {
      interview.status = status;
    } else if (date || time) {
      interview.status = 'Rescheduled';
    }

    await interview.save();

    await createNotification({
      userId: interview.candidateId,
      message: `Interview update (${interview.roundName}) for "${
        interview.jobId?.title || 'Job'
      }": Status is now ${interview.status} (${new Date(interview.date).toLocaleDateString()} at ${
        interview.time
      }).`,
      type: 'interview',
      relatedEntityId: interview._id
    });

    await logActivity({
      userId: req.user._id,
      action: 'INTERVIEW_UPDATED',
      entityType: 'Interview',
      entityId: interview._id,
      details: `Interview ${interview.status}`
    });

    return sendSuccess(res, 200, 'Interview updated successfully.', { interview });
  } catch (err) {
    return next(err);
  }
};

const downloadInterviewIcs = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id).populate({
      path: 'jobId',
      select: 'title companyId',
      populate: { path: 'companyId', select: 'name' }
    });

    if (!interview) {
      return next(new AppError('Interview not found.', 404));
    }

    const isOwner =
      interview.candidateId.toString() === req.user._id.toString() ||
      interview.recruiterId.toString() === req.user._id.toString();

    if (!isOwner && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to export this interview.', 403));
    }

    const icsContent = generateInterviewIcs({
      interview,
      jobTitle: interview.jobId?.title || 'Role',
      companyName: interview.jobId?.companyId?.name || 'Company'
    });

    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="interview-round-${interview.roundNumber}.ics"`
    );
    return res.send(icsContent);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  scheduleInterview,
  getMyInterviews,
  getInterviewsByApplication,
  updateInterview,
  downloadInterviewIcs
};
