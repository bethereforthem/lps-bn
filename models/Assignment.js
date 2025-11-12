const pool = require("../config/database");

class Assignment {
  static async create(course_id, title, description, due_date) {
    const result = await pool.query(
      "INSERT INTO assignments (course_id, title, description, due_date) VALUES ($1, $2, $3, $4) RETURNING *",
      [course_id, title, description, due_date]
    );
    return result.rows[0];
  }

  static async findById(assignment_id) {
    const result = await pool.query(
      "SELECT * FROM assignments WHERE assignment_id = $1",
      [assignment_id]
    );
    return result.rows[0];
  }

  static async getCourseAssignments(course_id) {
    const result = await pool.query(
      "SELECT * FROM assignments WHERE course_id = $1 ORDER BY due_date ASC",
      [course_id]
    );
    return result.rows;
  }

  static async update(assignment_id, title, description, due_date) {
    const result = await pool.query(
      "UPDATE assignments SET title = $1, description = $2, due_date = $3 WHERE assignment_id = $4 RETURNING *",
      [title, description, due_date, assignment_id]
    );
    return result.rows[0];
  }

  static async delete(assignment_id) {
    const result = await pool.query(
      "DELETE FROM assignments WHERE assignment_id = $1 RETURNING assignment_id",
      [assignment_id]
    );
    return result.rows[0];
  }
}

module.exports = Assignment;
