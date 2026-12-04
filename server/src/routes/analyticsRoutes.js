const express = require('express');
const {
  getRecruiterAnalytics,
  getMyActivityLogs
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/recruiter', protect, authorize('recruiter'), getRecruiterAnalytics);
router.get('/activity', protect, getMyActivityLogs);

module.exports = router;
