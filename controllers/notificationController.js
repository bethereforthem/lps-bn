const Notification = require("../models/Notification");
const { AppError, catchAsync } = require("../utils/errorHandler");

exports.getMyNotifications = catchAsync(async (req, res, next) => {
  const user_id = req.user.user_id;
  const { unread_only } = req.query;

  const notifications = await Notification.getUserNotifications(
    user_id,
    unread_only === "true"
  );

  res.json({
    total: notifications.length,
    notifications,
  });
});

exports.getUnreadCount = catchAsync(async (req, res, next) => {
  const user_id = req.user.user_id;

  const count = await Notification.getUnreadCount(user_id);

  res.json({ unreadCount: count });
});

exports.markAsRead = catchAsync(async (req, res, next) => {
  const { notification_id } = req.params;

  const notification = await Notification.markAsRead(notification_id);

  res.json({
    message: "Notification marked as read",
    notification,
  });
});

exports.markAllAsRead = catchAsync(async (req, res, next) => {
  const user_id = req.user.user_id;

  await Notification.markAllAsRead(user_id);

  res.json({ message: "All notifications marked as read" });
});

exports.deleteNotification = catchAsync(async (req, res, next) => {
  const { notification_id } = req.params;

  await Notification.delete(notification_id);

  res.json({ message: "Notification deleted successfully" });
});
