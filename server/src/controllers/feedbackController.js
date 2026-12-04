const InterviewFeedback = require('../models/InterviewFeedback');
const Interview = require('../models/Interview');
const Application = require('../models/Application');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const { createNotification } = require('../utils/notificationHelper');
const { logActivity } = require('../utils/activityLogger');

const submitFeedback = async (req, res, next) => {
  try {
    const {
      interviewId,
      ratings,
      comments,
      recommendation,
      shareWithCandidate = false
    } = req.body;

    if (!interviewId || !ratings || !comments || !recommendation) {
      return next(
        new AppError(
          'interviewId, ratings, comments, and recommendation are required.',
          400
        )
      );
    }

    const interview = await Interview.findById(interviewId).populate('jobId', 'title');
    if (!interview) {
      return next(new AppError('Interview not found.', 404));
    }

    if (interview.recruiterId.toString() !== req.user._id.toString()) {
      return next(
        new AppError('You are not authorized to submit feedback for this interview.', 403)
      );
    }

    const existing = await InterviewFeedback.findOne({
      interviewId: interview._id,
      interviewerId: req.user._id
    });

    let feedback;
    if (existing) {
      existing.ratings = ratings;
      existing.comments = String(comments).trim();
      existing.recommendation = recommendation;
      existing.shareWithCandidate = Boolean(shareWithCandidate);
      existing.interviewerName = interview.interviewerName || req.user.name;
      feedback = await existing.save();
    } else {
      feedback = await InterviewFeedback.create({
        interviewId: interview._id,
        applicationId: interview.applicationId,
        interviewerId: req.user._id,
        interviewerName: interview.interviewerName || req.user.name,
        ratings,
        comments: String(comments).trim(),
        recommendation,
        shareWithCandidate: Boolean(shareWithCandidate)
      });
    }

    if (interview.status === 'Scheduled' || interview.status === 'Rescheduled') {
      interview.status = 'Completed';
      await interview.save();
    }

    if (feedback.shareWithCandidate) {
      await createNotification({
        userId: interview.candidateId,
        message: `Interview evaluation feedback for "${
          interview.jobId?.title || 'Job'
        }" (${interview.roundName}) is now available.`,
        type: 'feedback',
        relatedEntityId: interview.applicationId
      });
    }

    await logActivity({
      userId: req.user._id,
      action: 'FEEDBACK_SUBMITTED',
      entityType: 'InterviewFeedback',
      entityId: feedback._id,
      details: `Score ${feedback.totalScore}/100 (${feedback.recommendation})`
    });

    return sendSuccess(res, 201, 'Interview evaluation submitted.', { feedback });
  } catch (err) {
    return next(err);
  }
};

const getFeedbackByApplication = async (req, res, next) => {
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
      return next(new AppError('Not authorized to view feedback for this application.', 403));
    }

    const query = { applicationId: application._id };
    if (isCandidate && req.user.role === 'candidate') {
      query.shareWithCandidate = true;
    }

    const feedbacks = await InterviewFeedback.find(query)
      .populate('interviewId', 'roundNumber roundName date interviewType')
      .sort({ createdAt: 1 })
      .lean();

    return sendSuccess(res, 200, 'Feedback history fetched.', { feedbacks });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  submitFeedback,
  getFeedbackByApplication
};
