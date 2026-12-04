const mongoose = require('mongoose');
const { AppError } = require('../utils/apiResponse');

const validateObjectId = (paramName = 'id') => (req, res, next) => {
  const value = req.params[paramName];
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return next(new AppError(`Invalid ID format for parameter '${paramName}'.`, 400));
  }
  return next();
};

const requireFields = (fields) => (req, res, next) => {
  const missing = fields.filter((field) => {
    const val = req.body[field];
    return val === undefined || val === null || (typeof val === 'string' && val.trim() === '');
  });

  if (missing.length > 0) {
    return next(
      new AppError(`Missing required fields: ${missing.join(', ')}`, 400, {
        missingFields: missing
      })
    );
  }
  return next();
};

module.exports = { validateObjectId, requireFields };
