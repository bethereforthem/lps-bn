const pool = require("../config/database");

class PostReaction {
  static async toggle(post_id, user_id, reaction_type = "like") {
    // Check if reaction exists
    const existing = await pool.query(
      "SELECT * FROM post_reactions WHERE post_id = $1 AND user_id = $2",
      [post_id, user_id]
    );

    if (existing.rows.length > 0) {
      // Remove reaction (unlike)
      await pool.query(
        "DELETE FROM post_reactions WHERE post_id = $1 AND user_id = $2",
        [post_id, user_id]
      );
      return { action: "removed" };
    } else {
      // Add reaction
      const result = await pool.query(
        "INSERT INTO post_reactions (post_id, user_id, reaction_type) VALUES ($1, $2, $3) RETURNING *",
        [post_id, user_id, reaction_type]
      );
      return { action: "added", reaction: result.rows[0] };
    }
  }

  static async getPostReactions(post_id) {
    const result = await pool.query(
      `SELECT pr.*, u.fname, u.lname FROM post_reactions pr 
       JOIN users u ON pr.user_id = u.user_id 
       WHERE pr.post_id = $1 ORDER BY pr.created_at DESC`,
      [post_id]
    );
    return result.rows;
  }

  static async getCount(post_id) {
    const result = await pool.query(
      "SELECT COUNT(*) as count FROM post_reactions WHERE post_id = $1",
      [post_id]
    );
    return parseInt(result.rows[0].count);
  }
}

module.exports = PostReaction;
