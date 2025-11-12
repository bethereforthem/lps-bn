const pool = require("../config/database");

class Quiz {
  static async create(course_id, title) {
    const result = await pool.query(
      "INSERT INTO quizzes (course_id, title) VALUES ($1, $2) RETURNING *",
      [course_id, title]
    );
    return result.rows[0];
  }

  static async findById(quiz_id) {
    const result = await pool.query(
      "SELECT * FROM quizzes WHERE quiz_id = $1",
      [quiz_id]
    );
    return result.rows[0];
  }

  static async getCourseQuizzes(course_id) {
    const result = await pool.query(
      "SELECT * FROM quizzes WHERE course_id = $1 ORDER BY created_at DESC",
      [course_id]
    );
    return result.rows;
  }

  static async delete(quiz_id) {
    const result = await pool.query(
      "DELETE FROM quizzes WHERE quiz_id = $1 RETURNING quiz_id",
      [quiz_id]
    );
    return result.rows[0];
  }
}

module.exports = Quiz;
