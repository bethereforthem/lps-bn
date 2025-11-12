const pool = require("../config/database");

class Enrollment {
  static async create(student_id, course_id) {
    const result = await pool.query(
      "INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2) RETURNING *",
      [student_id, course_id]
    );
    return result.rows[0];
  }

  static async findByStudentAndCourse(student_id, course_id) {
    const result = await pool.query(
      "SELECT * FROM enrollments WHERE student_id = $1 AND course_id = $2",
      [student_id, course_id]
    );
    return result.rows[0];
  }

  static async getStudentCourses(student_id) {
    const result = await pool.query(
      "SELECT c.*, u.fname, u.lname, u.email FROM enrollments e JOIN courses c ON e.course_id = c.course_id JOIN users u ON c.lecturer_id = u.user_id WHERE e.student_id = $1 ORDER BY e.enrolled_at DESC",
      [student_id]
    );
    return result.rows;
  }

  static async getCourseStudents(course_id) {
    const result = await pool.query(
      "SELECT u.user_id, u.fname, u.lname, u.email, e.enrolled_at FROM enrollments e JOIN users u ON e.student_id = u.user_id WHERE e.course_id = $1 ORDER BY e.enrolled_at DESC",
      [course_id]
    );
    return result.rows;
  }

  static async delete(student_id, course_id) {
    const result = await pool.query(
      "DELETE FROM enrollments WHERE student_id = $1 AND course_id = $2 RETURNING *",
      [student_id, course_id]
    );
    return result.rows[0];
  }

  static async getEnrollmentCount(course_id) {
    const result = await pool.query(
      "SELECT COUNT(*) as count FROM enrollments WHERE course_id = $1",
      [course_id]
    );
    return parseInt(result.rows[0].count);
  }
}

module.exports = Enrollment;
