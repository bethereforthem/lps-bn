const pool = require("../config/database");

class Material {
  static async create(course_id, title, file_url, file_type) {
    const result = await pool.query(
      "INSERT INTO course_materials (course_id, title, file_url, file_type) VALUES ($1, $2, $3, $4) RETURNING *",
      [course_id, title, file_url, file_type]
    );
    return result.rows[0];
  }

  static async findById(material_id) {
    const result = await pool.query(
      "SELECT * FROM course_materials WHERE material_id = $1",
      [material_id]
    );
    return result.rows[0];
  }

  static async getCourseMaterials(course_id) {
    const result = await pool.query(
      "SELECT * FROM course_materials WHERE course_id = $1 ORDER BY uploaded_at DESC",
      [course_id]
    );
    return result.rows;
  }

  static async delete(material_id) {
    const result = await pool.query(
      "DELETE FROM course_materials WHERE material_id = $1 RETURNING material_id",
      [material_id]
    );
    return result.rows[0];
  }
}

module.exports = Material;
