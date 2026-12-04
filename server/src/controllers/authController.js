const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const CandidateProfile = require('../models/CandidateProfile');
const Company = require('../models/Company');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const { logActivity } = require('../utils/activityLogger');

const generateToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return next(new AppError('Name, email, and password are required.', 400));
    }

    if (String(password).length < 6) {
      return next(new AppError('Password must be at least 6 characters long.', 400));
    }

    const chosenRole = role || 'candidate';
    if (!['candidate', 'recruiter'].includes(chosenRole)) {
      return next(
        new AppError('Registration role must be either candidate or recruiter.', 400)
      );
    }

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return next(new AppError('An account with this email already exists.', 409));
    }

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      passwordHash,
      role: chosenRole,
      status: 'active'
    });

    if (chosenRole === 'candidate') {
      await CandidateProfile.create({ userId: user._id, completionPercentage: 0 });
    }

    await logActivity({
      userId: user._id,
      action: 'USER_REGISTERED',
      entityType: 'User',
      entityId: user._id,
      details: `Registered as ${chosenRole}`
    });

    const token = generateToken(user);

    return sendSuccess(res, 201, 'Registration successful.', {
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (err) {
    return next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError('Email and password are required.', 400));
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select(
      '+passwordHash'
    );

    if (!user) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new AppError('Invalid email or password.', 401));
    }

    if (user.status !== 'active') {
      return next(
        new AppError(
          `Account is ${user.status}. Please contact an administrator to reactivate.`,
          403
        )
      );
    }

    await logActivity({
      userId: user._id,
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user._id,
      details: `Logged in (${user.role})`
    });

    const token = generateToken(user);

    return sendSuccess(res, 200, 'Login successful.', {
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (err) {
    return next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).lean();
    if (!user) {
      return next(new AppError('User not found.', 404));
    }

    let extra = {};
    if (user.role === 'candidate') {
      const profile = await CandidateProfile.findOne({ userId: user._id }).lean();
      extra.completionPercentage = profile ? profile.completionPercentage : 0;
      extra.profilePicture = profile ? profile.profilePicture : '';
    } else if (user.role === 'recruiter') {
      const company = await Company.findOne({ recruiterId: user._id }).lean();
      extra.company = company || null;
    }

    return sendSuccess(res, 200, 'Current user fetched.', {
      user: { ...user, ...extra }
    });
  } catch (err) {
    return next(err);
  }
};

const updateAccount = async (req, res, next) => {
  try {
    const { name, currentPassword, newPassword, status } = req.body;
    const user = await User.findById(req.user._id).select('+passwordHash');

    if (!user) {
      return next(new AppError('User not found.', 404));
    }

    if (name !== undefined && String(name).trim().length >= 2) {
      user.name = String(name).trim();
    }

    if (newPassword) {
      if (!currentPassword) {
        return next(new AppError('Current password is required to set a new password.', 400));
      }
      const valid = await user.comparePassword(currentPassword);
      if (!valid) {
        return next(new AppError('Current password is incorrect.', 400));
      }
      if (String(newPassword).length < 6) {
        return next(new AppError('New password must be at least 6 characters.', 400));
      }
      user.passwordHash = await User.hashPassword(newPassword);
    }

    if (status && ['active', 'deactivated'].includes(status)) {
      user.status = status;
    }

    await user.save();

    await logActivity({
      userId: user._id,
      action: 'ACCOUNT_UPDATED',
      entityType: 'User',
      entityId: user._id,
      details: status === 'deactivated' ? 'Account deactivated by user' : 'Account settings updated'
    });

    return sendSuccess(res, 200, 'Account updated successfully.', {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (err) {
    return next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return next(new AppError('Please provide your registered email address.', 400));
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) {
      return sendSuccess(
        res,
        200,
        'If an account exists with that email, the password reset request has been accepted.'
      );
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${rawToken}`;

    const resetDetails = process.env.NODE_ENV === 'development'
      ? { resetToken: rawToken, resetUrl, expiresInMinutes: 15 }
      : null;

    return sendSuccess(
      res,
      200,
      'If an account exists with that email, the password reset request has been accepted.',
      resetDetails
    );
  } catch (err) {
    return next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || String(password).length < 6) {
      return next(new AppError('New password must be at least 6 characters long.', 400));
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() }
    }).select('+resetPasswordToken +resetPasswordExpires +passwordHash');

    if (!user) {
      return next(new AppError('Password reset token is invalid or has expired.', 400));
    }

    user.passwordHash = await User.hashPassword(password);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    await logActivity({
      userId: user._id,
      action: 'PASSWORD_RESET',
      entityType: 'User',
      entityId: user._id,
      details: 'Password reset completed'
    });

    return sendSuccess(res, 200, 'Password has been reset successfully. You may now log in.');
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateAccount,
  forgotPassword,
  resetPassword
};
