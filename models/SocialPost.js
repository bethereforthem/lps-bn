const pool = require("../config/database");

class SocialPost {
  static async create(
    user_id,
    course_id,
    title,
    content,
    image_url,
    post_type
  ) {
    const result = await pool.query(
      "INSERT INTO social_posts (user_id, course_id, title, content, image_url, post_type) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
      [user_id, course_id, title, content, image_url, post_type]
    );
    return result.rows[0];
  }

  static async findById(post_id) {
    const result = await pool.query(
      `SELECT sp.*, u.fname, u.lname, u.email, u.role,
       (SELECT COUNT(*) FROM post_reactions WHERE post_id = sp.post_id) as reaction_count,
       (SELECT COUNT(*) FROM post_comments WHERE post_id = sp.post_id) as comment_count
       FROM social_posts sp 
       JOIN users u ON sp.user_id = u.user_id 
       WHERE sp.post_id = $1`,
      [post_id]
    );
    return result.rows[0];
  }

  static async getAll(course_id = null, limit = 50, offset = 0) {
    let query = `
      SELECT sp.*, u.fname, u.lname, u.role, c.title as course_title,
      (SELECT COUNT(*) FROM post_reactions WHERE post_id = sp.post_id) as reaction_count,
      (SELECT COUNT(*) FROM post_comments WHERE post_id = sp.post_id) as comment_count
      FROM social_posts sp 
      JOIN users u ON sp.user_id = u.user_id 
      LEFT JOIN courses c ON sp.course_id = c.course_id
    `;
    const params = [];

    if (course_id) {
      query += " WHERE sp.course_id = $1";
      params.push(course_id);
    }

    query +=
      " ORDER BY sp.created_at DESC LIMIT $" +
      (params.length + 1) +
      " OFFSET $" +
      (params.length + 2);
    params.push(limit, offset);

    const result = await pool.query(query, params);
    return result.rows;
  }

  static async getUserPosts(user_id) {
    const result = await pool.query(
      `SELECT sp.*, 
       (SELECT COUNT(*) FROM post_reactions WHERE post_id = sp.post_id) as reaction_count,
       (SELECT COUNT(*) FROM post_comments WHERE post_id = sp.post_id) as comment_count
       FROM social_posts sp WHERE user_id = $1 ORDER BY created_at DESC`,
      [user_id]
    );
    return result.rows;
  }

  static async update(post_id, title, content, image_url) {
    const result = await pool.query(
      "UPDATE social_posts SET title = $1, content = $2, image_url = $3, updated_at = NOW() WHERE post_id = $4 RETURNING *",
      [title, content, image_url, post_id]
    );
    return result.rows[0];
  }

  static async delete(post_id) {
    const result = await pool.query(
      "DELETE FROM social_posts WHERE post_id = $1 RETURNING post_id",
      [post_id]
    );
    return result.rows[0];
  }
}

module.exports = SocialPost;
