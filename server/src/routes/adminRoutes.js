const express = require('express');
const {
  getPlatformAnalytics,
  listUsers,
  updateUserStatus,
  listCompanies,
  verifyCompany,
  listAllJobs,
  moderateJob,
  listReports,
  updateReport,
  listActivityLogs
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/analytics', getPlatformAnalytics);
router.get('/users', listUsers);
router.patch('/users/:id/status', validateObjectId('id'), updateUserStatus);
router.get('/companies', listCompanies);
router.patch('/companies/:id/verify', validateObjectId('id'), verifyCompany);
router.get('/jobs', listAllJobs);
router.patch('/jobs/:id/moderate', validateObjectId('id'), moderateJob);
router.get('/reports', listReports);
router.patch('/reports/:id', validateObjectId('id'), updateReport);
router.get('/activity-logs', listActivityLogs);

module.exports = router;
