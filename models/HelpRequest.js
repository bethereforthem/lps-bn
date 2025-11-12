const pool = require("../config/database");

class HelpRequest {
  static async create(student_id, course_id, title, description, priority) {
    const result = await pool.query(
      "INSERT INTO help_requests (student_id, course_id, title, description, priority) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [student_id, course_id, title, description, priority]
    );
    return result.rows[0];
  }

  static async findById(request_id) {
    const result = await pool.query(
      `SELECT hr.*, u.fname, u.lname, u.email, c.title as course_title 
       FROM help_requests hr 
       JOIN users u ON hr.student_id = u.user_id 
       LEFT JOIN courses c ON hr.course_id = c.course_id 
       WHERE hr.request_id = $1`,
      [request_id]
    );
    return result.rows[0];
  }

  static async getAll(status = null, course_id = null) {
    let query = `
      SELECT hr.*, u.fname, u.lname, c.title as course_title,
      (SELECT COUNT(*) FROM help_responses WHERE request_id = hr.request_id) as response_count
      FROM help_requests hr 
      JOIN users u ON hr.student_id = u.user_id 
      LEFT JOIN courses c ON hr.course_id = c.course_id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      params.push(status);
      query += ` AND hr.status = $${params.length}`;
    }

    if (course_id) {
      params.push(course_id);
      query += ` AND hr.course_id = $${params.length}`;
    }

    query += " ORDER BY hr.created_at DESC";
    const result = await pool.query(query, params);
    return result.rows;
  }

  static async getStudentRequests(student_id) {
    const result = await pool.query(
      `SELECT hr.*, c.title as course_title,
       (SELECT COUNT(*) FROM help_responses WHERE request_id = hr.request_id) as response_count
       FROM help_requests hr 
       LEFT JOIN courses c ON hr.course_id = c.course_id 
       WHERE hr.student_id = $1 ORDER BY hr.created_at DESC`,
      [student_id]
    );
    return result.rows;
  }

  static async updateStatus(request_id, status) {
    const result = await pool.query(
      "UPDATE help_requests SET status = $1, updated_at = NOW() WHERE request_id = $2 RETURNING *",
      [status, request_id]
    );
    return result.rows[0];
  }

  static async delete(request_id) {
    const result = await pool.query(
      "DELETE FROM help_requests WHERE request_id = $1 RETURNING request_id",
      [request_id]
    );
    return result.rows[0];
  }
}

module.exports = HelpRequest;
