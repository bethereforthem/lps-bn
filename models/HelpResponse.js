const pool = require("../config/database");

class HelpResponse {
  static async create(request_id, responder_id, response_text, is_solution) {
    const result = await pool.query(
      "INSERT INTO help_responses (request_id, responder_id, response_text, is_solution) VALUES ($1, $2, $3, $4) RETURNING *",
      [request_id, responder_id, response_text, is_solution]
    );
    return result.rows[0];
  }

  static async getRequestResponses(request_id) {
    const result = await pool.query(
      `SELECT hr.*, u.fname, u.lname, u.role FROM help_responses hr 
       JOIN users u ON hr.responder_id = u.user_id 
       WHERE hr.request_id = $1 ORDER BY hr.created_at ASC`,
      [request_id]
    );
    return result.rows;
  }

  static async markAsSolution(response_id) {
    const result = await pool.query(
      "UPDATE help_responses SET is_solution = TRUE WHERE response_id = $1 RETURNING *",
      [response_id]
    );
    return result.rows[0];
  }
}

module.exports = HelpResponse;
