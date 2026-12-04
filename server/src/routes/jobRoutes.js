const express = require('express');
const {
  createJob,
  listJobs,
  getMyJobs,
  getJobById,
  updateJob,
  deleteJob
} = require('../controllers/jobController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, listJobs);
router.get('/my', protect, authorize('recruiter'), getMyJobs);
router.get('/:id', optionalAuth, validateObjectId('id'), getJobById);
router.post('/', protect, authorize('recruiter'), createJob);
router.put('/:id', protect, authorize('recruiter'), validateObjectId('id'), updateJob);
router.delete('/:id', protect, authorize('recruiter', 'admin'), validateObjectId('id'), deleteJob);

module.exports = router;
