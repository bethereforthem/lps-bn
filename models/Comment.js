const pool = require("../config/database");

class Comment {
  static async create(discussion_id, user_id, content) {
    const result = await pool.query(
      "INSERT INTO comments (discussion_id, user_id, content) VALUES ($1, $2, $3) RETURNING *",
      [discussion_id, user_id, content]
    );
    return result.rows[0];
  }

  static async findById(comment_id) {
    const result = await pool.query(
      "SELECT c.*, u.fname, u.lname FROM comments c JOIN users u ON c.user_id = u.user_id WHERE c.comment_id = $1",
      [comment_id]
    );
    return result.rows[0];
  }

  static async getDiscussionComments(discussion_id) {
    const result = await pool.query(
      "SELECT c.*, u.fname, u.lname, u.role FROM comments c JOIN users u ON c.user_id = u.user_id WHERE c.discussion_id = $1 ORDER BY c.created_at ASC",
      [discussion_id]
    );
    return result.rows;
  }

  static async delete(comment_id) {
    const result = await pool.query(
      "DELETE FROM comments WHERE comment_id = $1 RETURNING comment_id",
      [comment_id]
    );
    return result.rows[0];
  }
}

module.exports = Comment;
