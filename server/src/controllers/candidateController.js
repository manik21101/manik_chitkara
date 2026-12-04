const fs = require('fs');
const path = require('path');
const CandidateProfile = require('../models/CandidateProfile');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const { calculateProfileCompletion } = require('../utils/profileCompletion');
const { parseResumePdf } = require('../utils/resumeParser');
const { logActivity } = require('../utils/activityLogger');
const { deleteStoredFile, materializeStoredFile } = require('../utils/fileStore');

const safeUnlink = async (relativePath) => {
  if (!relativePath) return;
  try {
    const cleanRel = relativePath.replace(/^\/+/, '');
    const fullPath = path.join(__dirname, '..', '..', cleanRel);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
    await deleteStoredFile(relativePath);
  } catch (err) {
    console.error('File cleanup error:', err.message);
  }
};

const getMyProfile = async (req, res, next) => {
  try {
    let profile = await CandidateProfile.findOne({ userId: req.user._id }).populate(
      'userId',
      'name email role status'
    );

    if (!profile) {
      profile = await CandidateProfile.create({ userId: req.user._id, completionPercentage: 0 });
      profile = await CandidateProfile.findById(profile._id).populate(
        'userId',
        'name email role status'
      );
    }

    return sendSuccess(res, 200, 'Candidate profile fetched.', { profile });
  } catch (err) {
    return next(err);
  }
};

const updateMyProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'phone',
      'location',
      'headline',
      'bio',
      'education',
      'experience',
      'skills',
      'certifications',
      'projects',
      'achievements',
      'profileLinks'
    ];

    let profile = await CandidateProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new CandidateProfile({ userId: req.user._id });
    }

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (field === 'skills' && Array.isArray(req.body.skills)) {
          profile.skills = [
            ...new Set(req.body.skills.map((s) => String(s).trim()).filter(Boolean))
          ];
        } else {
          profile[field] = req.body[field];
        }
      }
    }

    profile.completionPercentage = calculateProfileCompletion(profile);
    await profile.save();

    const populated = await CandidateProfile.findById(profile._id).populate(
      'userId',
      'name email role status'
    );

    await logActivity({
      userId: req.user._id,
      action: 'PROFILE_UPDATED',
      entityType: 'CandidateProfile',
      entityId: profile._id,
      details: `Profile completion: ${profile.completionPercentage}%`
    });

    return sendSuccess(res, 200, 'Profile updated successfully.', { profile: populated });
  } catch (err) {
    return next(err);
  }
};

const uploadCandidateResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError('Please upload a PDF resume file.', 400));
    }

    let profile = await CandidateProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new CandidateProfile({ userId: req.user._id });
    }

    if (profile.resume && profile.resume.path) {
      await safeUnlink(profile.resume.path);
    }

    profile.resume = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: `/uploads/resumes/${req.file.filename}`,
      size: req.file.size,
      uploadedAt: new Date()
    };

    profile.completionPercentage = calculateProfileCompletion(profile);
    await profile.save();

    await logActivity({
      userId: req.user._id,
      action: 'RESUME_UPLOADED',
      entityType: 'CandidateProfile',
      entityId: profile._id,
      details: `Uploaded ${req.file.originalname}`
    });

    return sendSuccess(res, 200, 'Resume uploaded successfully.', {
      resume: profile.resume,
      completionPercentage: profile.completionPercentage
    });
  } catch (err) {
    return next(err);
  }
};

const parseCandidateResume = async (req, res, next) => {
  try {
    let targetFilePath = null;
    let isTempFile = false;

    if (req.file) {
      targetFilePath = req.file.path;
      isTempFile = true;
    } else {
      const profile = await CandidateProfile.findOne({ userId: req.user._id });
      if (profile?.resume?.path) {
        targetFilePath = path.join(
          __dirname,
          '..',
          '..',
          profile.resume.path.replace(/^\/+/, '')
        );
      }
    }

    if (!targetFilePath || !fs.existsSync(targetFilePath)) {
      const profile = await CandidateProfile.findOne({ userId: req.user._id });
      const storedPath = profile?.resume?.path ? await materializeStoredFile(profile.resume.path) : null;
      if (!storedPath) {
        return next(new AppError('No resume PDF available to parse.', 400));
      }
      targetFilePath = storedPath;
    }

    const extracted = await parseResumePdf(targetFilePath);

    if (isTempFile) {
      try {
        fs.unlinkSync(targetFilePath);
      } catch (e) {
        // Ignore temp cleanup errors
      }
    }

    return sendSuccess(
      res,
      200,
      'Resume parsed. Please review the extracted details before saving to your profile.',
      { extracted }
    );
  } catch (err) {
    return next(err);
  }
};

const uploadCandidateAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError('Please upload an image file (JPG, PNG, WEBP).', 400));
    }

    let profile = await CandidateProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new CandidateProfile({ userId: req.user._id });
    }

    if (profile.profilePicture) {
      await safeUnlink(profile.profilePicture);
    }

    profile.profilePicture = `/uploads/avatars/${req.file.filename}`;
    profile.completionPercentage = calculateProfileCompletion(profile);
    await profile.save();

    return sendSuccess(res, 200, 'Profile picture updated successfully.', {
      profilePicture: profile.profilePicture,
      completionPercentage: profile.completionPercentage
    });
  } catch (err) {
    return next(err);
  }
};

const getCandidateProfileById = async (req, res, next) => {
  try {
    const profile = await CandidateProfile.findOne({ userId: req.params.userId }).populate(
      'userId',
      'name email role status'
    );

    if (!profile) {
      return next(new AppError('Candidate profile not found.', 404));
    }

    return sendSuccess(res, 200, 'Candidate profile retrieved.', { profile });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  uploadCandidateResume,
  parseCandidateResume,
  uploadCandidateAvatar,
  getCandidateProfileById
};
