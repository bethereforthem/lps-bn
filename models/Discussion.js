const pool = require("../config/database");

class Discussion {
  static async create(course_id, student_id, title, content) {
    const result = await pool.query(
      "INSERT INTO discussions (course_id, student_id, title, content) VALUES ($1, $2, $3, $4) RETURNING *",
      [course_id, student_id, title, content]
    );
    return result.rows[0];
  }

  static async findById(discussion_id) {
    const result = await pool.query(
      "SELECT d.*, u.fname, u.lname, u.email FROM discussions d JOIN users u ON d.student_id = u.user_id WHERE d.discussion_id = $1",
      [discussion_id]
    );
    return result.rows[0];
  }

  static async getCourseDiscussions(course_id) {
    const result = await pool.query(
      "SELECT d.*, u.fname, u.lname FROM discussions d JOIN users u ON d.student_id = u.user_id WHERE d.course_id = $1 ORDER BY d.created_at DESC",
      [course_id]
    );
    return result.rows;
  }

  static async delete(discussion_id) {
    const result = await pool.query(
      "DELETE FROM discussions WHERE discussion_id = $1 RETURNING discussion_id",
      [discussion_id]
    );
    return result.rows[0];
  }
}

module.exports = Discussion;
