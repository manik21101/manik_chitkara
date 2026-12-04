const Notification = require('../models/Notification');
const { AppError, sendSuccess } = require('../utils/apiResponse');

const getMyNotifications = async (req, res, next) => {
  try {
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50).lean(),
      Notification.countDocuments({ userId: req.user._id, isRead: false })
    ]);

    return sendSuccess(res, 200, 'Notifications fetched.', {
      notifications,
      unreadCount
    });
  } catch (err) {
    return next(err);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return next(new AppError('Notification not found.', 404));
    }

    return sendSuccess(res, 200, 'Notification marked as read.', { notification });
  } catch (err) {
    return next(err);
  }
};

const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
    return sendSuccess(res, 200, 'All notifications marked as read.');
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getMyNotifications,
  markAsRead,
  markAllAsRead
};
