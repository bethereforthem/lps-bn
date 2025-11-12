const pool = require("../config/database");

class PostComment {
  static async create(post_id, user_id, content) {
    const result = await pool.query(
      "INSERT INTO post_comments (post_id, user_id, content) VALUES ($1, $2, $3) RETURNING *",
      [post_id, user_id, content]
    );
    return result.rows[0];
  }

  static async getPostComments(post_id) {
    const result = await pool.query(
      `SELECT pc.*, u.fname, u.lname, u.role FROM post_comments pc 
       JOIN users u ON pc.user_id = u.user_id 
       WHERE pc.post_id = $1 ORDER BY pc.created_at ASC`,
      [post_id]
    );
    return result.rows;
  }

  static async update(comment_id, content) {
    const result = await pool.query(
      "UPDATE post_comments SET content = $1, updated_at = NOW() WHERE comment_id = $2 RETURNING *",
      [content, comment_id]
    );
    return result.rows[0];
  }

  static async delete(comment_id) {
    const result = await pool.query(
      "DELETE FROM post_comments WHERE comment_id = $1 RETURNING comment_id",
      [comment_id]
    );
    return result.rows[0];
  }
}

module.exports = PostComment;
