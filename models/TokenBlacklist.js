const pool = require("../config/database");

class TokenBlacklist {
  static async add(token, user_id, expires_at) {
    const result = await pool.query(
      "INSERT INTO token_blacklist (token, user_id, expires_at) VALUES ($1, $2, $3) RETURNING *",
      [token, user_id, expires_at]
    );
    return result.rows[0];
  }

  static async isBlacklisted(token) {
    const result = await pool.query(
      "SELECT * FROM token_blacklist WHERE token = $1 AND expires_at > NOW()",
      [token]
    );
    return result.rows.length > 0;
  }

  static async cleanup() {
    // Remove expired tokens (run this periodically)
    await pool.query("DELETE FROM token_blacklist WHERE expires_at <= NOW()");
  }
}

module.exports = TokenBlacklist;
