const express = require('express');
const {
  saveJob,
  removeSavedJob,
  getSavedJobs
} = require('../controllers/savedJobController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, authorize('candidate'));

router.get('/', getSavedJobs);
router.post('/:jobId', validateObjectId('jobId'), saveJob);
router.delete('/:jobId', validateObjectId('jobId'), removeSavedJob);

module.exports = router;
