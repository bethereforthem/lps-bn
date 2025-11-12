// const pool = require("../config/database");

// class User {
//   static async findByEmail(email) {
//     const result = await pool.query("SELECT * FROM users WHERE email = $1", [
//       email,
//     ]);
//     return result.rows[0];
//   }

//   static async findById(user_id) {
//     const result = await pool.query(
//       "SELECT user_id, fname, lname, email, role, is_active, created_at FROM users WHERE user_id = $1",
//       [user_id]
//     );
//     return result.rows[0];
//   }

//   static async create(fname, lname, email, password_hash, role = "student") {
//     const result = await pool.query(
//       "INSERT INTO users (fname, lname, email, password_hash, role) VALUES ($1, $2, $3, $4, $5) RETURNING user_id, fname, lname, email, role",
//       [fname, lname, email, password_hash, role]
//     );
//     return result.rows[0];
//   }

//   static async getAll(role = null) {
//     let query =
//       "SELECT user_id, fname, lname, email, role, is_active, created_at FROM users";
//     const params = [];

//     if (role) {
//       query += " WHERE role = $1";
//       params.push(role);
//     }

//     query += " ORDER BY created_at DESC";
//     const result = await pool.query(query, params);
//     return result.rows;
//   }

//   static async update(user_id, fname, lname, is_active) {
//     const result = await pool.query(
//       "UPDATE users SET fname = $1, lname = $2, is_active = $3, updated_at = NOW() WHERE user_id = $4 RETURNING *",
//       [fname, lname, is_active, user_id]
//     );
//     return result.rows[0];
//   }

//   static async delete(user_id) {
//     const result = await pool.query(
//       "DELETE FROM users WHERE user_id = $1 RETURNING user_id",
//       [user_id]
//     );
//     return result.rows[0];
//   }
// }

// module.exports = User;

const pool = require("../config/database");

class User {
  static async findByEmail(email) {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);
    return result.rows[0];
  }

  static async findById(user_id) {
    const result = await pool.query(
      "SELECT user_id, fname, lname, email, role, is_active, is_email_verified, created_at FROM users WHERE user_id = $1",
      [user_id]
    );
    return result.rows[0];
  }

  static async create(fname, lname, email, password_hash, role = "student") {
    const result = await pool.query(
      "INSERT INTO users (fname, lname, email, password_hash, role) VALUES ($1, $2, $3, $4, $5) RETURNING user_id, fname, lname, email, role",
      [fname, lname, email, password_hash, role]
    );
    return result.rows[0];
  }

  static async getAll(role = null) {
    let query =
      "SELECT user_id, fname, lname, email, role, is_active, is_email_verified, created_at FROM users";
    const params = [];

    if (role) {
      query += " WHERE role = $1";
      params.push(role);
    }

    query += " ORDER BY created_at DESC";
    const result = await pool.query(query, params);
    return result.rows;
  }

  static async update(user_id, fname, lname, is_active) {
    const result = await pool.query(
      "UPDATE users SET fname = $1, lname = $2, is_active = $3, updated_at = NOW() WHERE user_id = $4 RETURNING *",
      [fname, lname, is_active, user_id]
    );
    return result.rows[0];
  }

  static async saveOTP(email, otp, expiry) {
    const result = await pool.query(
      "UPDATE users SET otp_code = $1, otp_expires_at = $2 WHERE email = $3 RETURNING user_id, email",
      [otp, expiry, email]
    );
    return result.rows[0];
  }

  static async verifyOTP(email, otp) {
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1 AND otp_code = $2 AND otp_expires_at > NOW()",
      [email, otp]
    );
    return result.rows[0];
  }

  static async markEmailVerified(email) {
    const result = await pool.query(
      "UPDATE users SET is_email_verified = TRUE, otp_code = NULL, otp_expires_at = NULL WHERE email = $1 RETURNING *",
      [email]
    );
    return result.rows[0];
  }

  static async updateLastLogin(user_id) {
    await pool.query("UPDATE users SET last_login = NOW() WHERE user_id = $1", [
      user_id,
    ]);
  }

  static async delete(user_id) {
    const result = await pool.query(
      "DELETE FROM users WHERE user_id = $1 RETURNING user_id",
      [user_id]
    );
    return result.rows[0];
  }

  static async toggleStatus(user_id, is_active) {
    const result = await pool.query(
      "UPDATE users SET is_active = $1, updated_at = NOW() WHERE user_id = $2 RETURNING *",
      [is_active, user_id]
    );
    return result.rows[0];
  }
}

module.exports = User;
