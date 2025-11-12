const pool = require("../config/database");

class StudentApplication {
  static async create(applicationData) {
    const {
      fname,
      lname,
      email,
      phone,
      address,
      date_of_birth,
      education_level,
      previous_institution,
      course_interest,
      motivation_letter,
      cv_url,
      transcript_url,
      id_document_url,
    } = applicationData;

    const result = await pool.query(
      `INSERT INTO student_applications 
       (fname, lname, email, phone, address, date_of_birth, education_level, 
        previous_institution, course_interest, motivation_letter, cv_url, transcript_url, id_document_url) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *`,
      [
        fname,
        lname,
        email,
        phone,
        address,
        date_of_birth,
        education_level,
        previous_institution,
        course_interest,
        motivation_letter,
        cv_url,
        transcript_url,
        id_document_url,
      ]
    );
    return result.rows[0];
  }

  static async findById(application_id) {
    const result = await pool.query(
      "SELECT * FROM student_applications WHERE application_id = $1",
      [application_id]
    );
    return result.rows[0];
  }

  static async getAll(status = null) {
    let query = "SELECT * FROM student_applications";
    const params = [];

    if (status) {
      query += " WHERE status = $1";
      params.push(status);
    }

    query += " ORDER BY submitted_at DESC";
    const result = await pool.query(query, params);
    return result.rows;
  }

  static async updateStatus(application_id, status, reviewed_by, review_notes) {
    const result = await pool.query(
      "UPDATE student_applications SET status = $1, reviewed_by = $2, review_notes = $3, reviewed_at = NOW() WHERE application_id = $4 RETURNING *",
      [status, reviewed_by, review_notes, application_id]
    );
    return result.rows[0];
  }

  static async addDocument(application_id, document_type, document_url) {
    const result = await pool.query(
      "INSERT INTO application_documents (application_id, document_type, document_url) VALUES ($1, $2, $3) RETURNING *",
      [application_id, document_type, document_url]
    );
    return result.rows[0];
  }

  static async getDocuments(application_id) {
    const result = await pool.query(
      "SELECT * FROM application_documents WHERE application_id = $1 ORDER BY uploaded_at DESC",
      [application_id]
    );
    return result.rows;
  }
}

module.exports = StudentApplication;
