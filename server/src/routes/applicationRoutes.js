const express = require('express');
const {
  applyForJob,
  getMyApplications,
  getApplicationsByJob,
  getApplicationById,
  updateApplicationStatus,
  addInternalNote,
  getOfferLetterData
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/',
  protect,
  authorize('candidate'),
  uploadResume.single('resume'),
  applyForJob
);
router.get('/my', protect, authorize('candidate'), getMyApplications);
router.get(
  '/job/:jobId',
  protect,
  authorize('recruiter', 'admin'),
  validateObjectId('jobId'),
  getApplicationsByJob
);
router.get('/:id', protect, validateObjectId('id'), getApplicationById);
router.patch(
  '/:id/status',
  protect,
  authorize('recruiter'),
  validateObjectId('id'),
  updateApplicationStatus
);
router.patch(
  '/:id/notes',
  protect,
  authorize('recruiter'),
  validateObjectId('id'),
  addInternalNote
);
router.get('/:id/offer-letter', protect, validateObjectId('id'), getOfferLetterData);

module.exports = router;
