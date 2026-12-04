const express = require('express');
const {
  submitFeedback,
  getFeedbackByApplication
} = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/', protect, authorize('recruiter'), submitFeedback);
router.get(
  '/application/:applicationId',
  protect,
  validateObjectId('applicationId'),
  getFeedbackByApplication
);

module.exports = router;
