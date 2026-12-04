const Notification = require('../models/Notification');
const { emitToUser } = require('../config/socket');

const createNotification = async ({
  userId,
  message,
  type = 'system',
  relatedEntityId = null,
  session = null
}) => {
  if (!userId || !message) return null;

  const docData = {
    userId,
    message,
    type,
    relatedEntityId,
    isRead: false,
    createdAt: new Date()
  };

  let notification;
  if (session) {
    const [created] = await Notification.create([docData], { session });
    notification = created;
  } else {
    notification = await Notification.create(docData);
  }

  emitToUser(userId, 'notification:new', notification);
  return notification;
};

module.exports = { createNotification };
