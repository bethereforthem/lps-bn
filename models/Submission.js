const pool = require("../config/database");

class Submission {
  static async create(assignment_id, student_id, file_url) {
    const result = await pool.query(
      "INSERT INTO submissions (assignment_id, student_id, file_url) VALUES ($1, $2, $3) RETURNING *",
      [assignment_id, student_id, file_url]
    );
    return result.rows[0];
  }

  static async findById(submission_id) {
    const result = await pool.query(
      "SELECT * FROM submissions WHERE submission_id = $1",
      [submission_id]
    );
    return result.rows[0];
  }

  static async getAssignmentSubmissions(assignment_id) {
    const result = await pool.query(
      "SELECT s.*, u.fname, u.lname, u.email FROM submissions s JOIN users u ON s.student_id = u.user_id WHERE s.assignment_id = $1 ORDER BY s.submitted_at DESC",
      [assignment_id]
    );
    return result.rows;
  }

  static async getStudentSubmissions(student_id, assignment_id = null) {
    let query =
      "SELECT s.*, a.title as assignment_title, a.due_date FROM submissions s JOIN assignments a ON s.assignment_id = a.assignment_id WHERE s.student_id = $1";
    const params = [student_id];

    if (assignment_id) {
      query += " AND s.assignment_id = $2";
      params.push(assignment_id);
    }

    query += " ORDER BY s.submitted_at DESC";
    const result = await pool.query(query, params);
    return result.rows;
  }

  static async gradeSubmission(submission_id, grade, feedback) {
    const result = await pool.query(
      "UPDATE submissions SET grade = $1, feedback = $2 WHERE submission_id = $3 RETURNING *",
      [grade, feedback, submission_id]
    );
    return result.rows[0];
  }
}

module.exports = Submission;
