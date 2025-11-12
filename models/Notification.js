const pool = require("../config/database");

class Notification {
  static async create(user_id, type, title, message, related_id, related_type) {
    const result = await pool.query(
      "INSERT INTO notifications (user_id, type, title, message, related_id, related_type) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
      [user_id, type, title, message, related_id, related_type]
    );
    return result.rows[0];
  }

  static async getUserNotifications(user_id, unread_only = false) {
    let query = "SELECT * FROM notifications WHERE user_id = $1";
    if (unread_only) {
      query += " AND is_read = FALSE";
    }
    query += " ORDER BY created_at DESC";

    const result = await pool.query(query, [user_id]);
    return result.rows;
  }

  static async markAsRead(notification_id) {
    const result = await pool.query(
      "UPDATE notifications SET is_read = TRUE WHERE notification_id = $1 RETURNING *",
      [notification_id]
    );
    return result.rows[0];
  }

  static async markAllAsRead(user_id) {
    await pool.query(
      "UPDATE notifications SET is_read = TRUE WHERE user_id = $1 AND is_read = FALSE",
      [user_id]
    );
  }

  static async getUnreadCount(user_id) {
    const result = await pool.query(
      "SELECT COUNT(*) as count FROM notifications WHERE user_id = $1 AND is_read = FALSE",
      [user_id]
    );
    return parseInt(result.rows[0].count);
  }

  static async delete(notification_id) {
    const result = await pool.query(
      "DELETE FROM notifications WHERE notification_id = $1 RETURNING notification_id",
      [notification_id]
    );
    return result.rows[0];
  }
}

module.exports = Notification;
