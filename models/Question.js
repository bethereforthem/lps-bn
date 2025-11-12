const pool = require("../config/database");

class Question {
  static async create(quiz_id, question_text, correct_answer, options) {
    const result = await pool.query(
      "INSERT INTO questions (quiz_id, question_text, correct_answer, options) VALUES ($1, $2, $3, $4) RETURNING *",
      [quiz_id, question_text, correct_answer, JSON.stringify(options)]
    );
    return result.rows[0];
  }

  static async findById(question_id) {
    const result = await pool.query(
      "SELECT * FROM questions WHERE question_id = $1",
      [question_id]
    );
    return result.rows[0];
  }

  static async getQuizQuestions(quiz_id) {
    const result = await pool.query(
      "SELECT * FROM questions WHERE quiz_id = $1 ORDER BY question_id ASC",
      [quiz_id]
    );
    return result.rows;
  }

  static async update(question_id, question_text, correct_answer, options) {
    const result = await pool.query(
      "UPDATE questions SET question_text = $1, correct_answer = $2, options = $3 WHERE question_id = $4 RETURNING *",
      [question_text, correct_answer, JSON.stringify(options), question_id]
    );
    return result.rows[0];
  }

  static async delete(question_id) {
    const result = await pool.query(
      "DELETE FROM questions WHERE question_id = $1 RETURNING question_id",
      [question_id]
    );
    return result.rows[0];
  }
}

module.exports = Question;
