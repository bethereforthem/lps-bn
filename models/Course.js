const pool = require("../config/database");

class Course {
  static async create(title, description, category, lecturer_id) {
    const result = await pool.query(
      "INSERT INTO courses (title, description, category, lecturer_id) VALUES ($1, $2, $3, $4) RETURNING *",
      [title, description, category, lecturer_id]
    );
    return result.rows[0];
  }

  static async findById(course_id) {
    const result = await pool.query(
      "SELECT c.*, u.fname, u.lname, u.email FROM courses c JOIN users u ON c.lecturer_id = u.user_id WHERE c.course_id = $1",
      [course_id]
    );
    return result.rows[0];
  }

  static async getAll(category = null) {
    let query =
      "SELECT c.*, u.fname, u.lname FROM courses c JOIN users u ON c.lecturer_id = u.user_id";
    const params = [];

    if (category) {
      query += " WHERE c.category = $1";
      params.push(category);
    }

    query += " ORDER BY c.created_at DESC";
    const result = await pool.query(query, params);
    return result.rows;
  }

  static async getByLecturer(lecturer_id) {
    const result = await pool.query(
      "SELECT * FROM courses WHERE lecturer_id = $1 ORDER BY created_at DESC",
      [lecturer_id]
    );
    return result.rows;
  }

  static async update(course_id, title, description, category) {
    const result = await pool.query(
      "UPDATE courses SET title = $1, description = $2, category = $3, updated_at = NOW() WHERE course_id = $4 RETURNING *",
      [title, description, category, course_id]
    );
    return result.rows[0];
  }

  static async delete(course_id) {
    const result = await pool.query(
      "DELETE FROM courses WHERE course_id = $1 RETURNING course_id",
      [course_id]
    );
    return result.rows[0];
  }

  static async getCategories() {
    const result = await pool.query(
      "SELECT DISTINCT category FROM courses WHERE category IS NOT NULL ORDER BY category"
    );
    return result.rows.map((row) => row.category);
  }
}

module.exports = Course;
