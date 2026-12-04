const express = require('express');
const {
  createCompany,
  getMyCompany,
  getCompanyById,
  updateCompany
} = require('../controllers/companyController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadLogo } = require('../middleware/uploadMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/',
  protect,
  authorize('recruiter'),
  uploadLogo.single('logo'),
  createCompany
);
router.get('/my', protect, authorize('recruiter'), getMyCompany);
router.get('/:id', validateObjectId('id'), getCompanyById);
router.put(
  '/:id',
  protect,
  authorize('recruiter'),
  validateObjectId('id'),
  uploadLogo.single('logo'),
  updateCompany
);

module.exports = router;
