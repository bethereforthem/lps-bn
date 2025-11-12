const pool = require("../config/database");

class Feedback {
  static async create(course_id, student_id, rating, comment) {
    const result = await pool.query(
      "INSERT INTO feedback (course_id, student_id, rating, comment) VALUES ($1, $2, $3, $4) RETURNING *",
      [course_id, student_id, rating, comment]
    );
    return result.rows[0];
  }

  static async getCourseFeedback(course_id) {
    const result = await pool.query(
      "SELECT f.*, u.fname, u.lname FROM feedback f JOIN users u ON f.student_id = u.user_id WHERE f.course_id = $1 ORDER BY f.submitted_at DESC",
      [course_id]
    );
    return result.rows;
  }

  static async getAverageRating(course_id) {
    const result = await pool.query(
      "SELECT AVG(rating) as avg_rating, COUNT(*) as total_feedback FROM feedback WHERE course_id = $1",
      [course_id]
    );
    return result.rows[0];
  }
}

module.exports = Feedback;
