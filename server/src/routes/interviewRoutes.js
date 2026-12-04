const express = require('express');
const {
  scheduleInterview,
  getMyInterviews,
  getInterviewsByApplication,
  updateInterview,
  downloadInterviewIcs
} = require('../controllers/interviewController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/', protect, authorize('recruiter'), scheduleInterview);
router.get('/my', protect, authorize('candidate', 'recruiter'), getMyInterviews);
router.get(
  '/application/:applicationId',
  protect,
  validateObjectId('applicationId'),
  getInterviewsByApplication
);
router.patch('/:id', protect, authorize('recruiter'), validateObjectId('id'), updateInterview);
router.get('/:id/ics', protect, validateObjectId('id'), downloadInterviewIcs);

module.exports = router;
