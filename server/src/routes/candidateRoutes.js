const express = require('express');
const {
  getMyProfile,
  updateMyProfile,
  uploadCandidateResume,
  parseCandidateResume,
  uploadCandidateAvatar,
  getCandidateProfileById
} = require('../controllers/candidateController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadResume, uploadAvatar } = require('../middleware/uploadMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/profile', protect, authorize('candidate'), getMyProfile);
router.put('/profile', protect, authorize('candidate'), updateMyProfile);
router.post(
  '/resume',
  protect,
  authorize('candidate'),
  uploadResume.single('resume'),
  uploadCandidateResume
);
router.post(
  '/resume/parse',
  protect,
  authorize('candidate'),
  uploadResume.single('resume'),
  parseCandidateResume
);
router.post(
  '/avatar',
  protect,
  authorize('candidate'),
  uploadAvatar.single('avatar'),
  uploadCandidateAvatar
);
router.get(
  '/:userId',
  protect,
  authorize('recruiter', 'admin'),
  validateObjectId('userId'),
  getCandidateProfileById
);

module.exports = router;
