const Company = require('../models/Company');
const Job = require('../models/Job');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const { logActivity } = require('../utils/activityLogger');

const createCompany = async (req, res, next) => {
  try {
    const { name, description, industry, location, website } = req.body;

    if (!name || !description || !industry || !location) {
      return next(
        new AppError('Company name, description, industry, and location are required.', 400)
      );
    }

    const existing = await Company.findOne({ recruiterId: req.user._id });
    if (existing) {
      return next(new AppError('You have already registered a company profile.', 409));
    }

    const company = await Company.create({
      name: String(name).trim(),
      description: String(description).trim(),
      industry: String(industry).trim(),
      location: String(location).trim(),
      website: website ? String(website).trim() : '',
      logo: req.file ? `/uploads/logos/${req.file.filename}` : '',
      recruiterId: req.user._id,
      verificationStatus: 'pending'
    });

    await logActivity({
      userId: req.user._id,
      action: 'COMPANY_REGISTERED',
      entityType: 'Company',
      entityId: company._id,
      details: `Registered company ${company.name} (pending verification)`
    });

    return sendSuccess(
      res,
      201,
      'Company profile registered and submitted for admin verification.',
      { company }
    );
  } catch (err) {
    return next(err);
  }
};

const getMyCompany = async (req, res, next) => {
  try {
    const company = await Company.findOne({ recruiterId: req.user._id });
    return sendSuccess(res, 200, 'Recruiter company fetched.', { company });
  } catch (err) {
    return next(err);
  }
};

const getCompanyById = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id).populate('recruiterId', 'name email');
    if (!company) {
      return next(new AppError('Company not found.', 404));
    }

    const openJobs = await Job.find({
      companyId: company._id,
      status: 'open',
      moderationStatus: 'approved'
    })
      .sort({ createdAt: -1 })
      .lean();

    return sendSuccess(res, 200, 'Company details fetched.', { company, openJobs });
  } catch (err) {
    return next(err);
  }
};

const updateCompany = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return next(new AppError('Company not found.', 404));
    }

    if (company.recruiterId.toString() !== req.user._id.toString()) {
      return next(new AppError('You are not authorized to update this company.', 403));
    }

    const { name, description, industry, location, website } = req.body;
    if (name) company.name = String(name).trim();
    if (description) company.description = String(description).trim();
    if (industry) company.industry = String(industry).trim();
    if (location) company.location = String(location).trim();
    if (website !== undefined) company.website = String(website).trim();
    if (req.file) {
      company.logo = `/uploads/logos/${req.file.filename}`;
    }

    await company.save();

    await logActivity({
      userId: req.user._id,
      action: 'COMPANY_UPDATED',
      entityType: 'Company',
      entityId: company._id,
      details: `Updated company ${company.name}`
    });

    return sendSuccess(res, 200, 'Company profile updated.', { company });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createCompany,
  getMyCompany,
  getCompanyById,
  updateCompany
};
