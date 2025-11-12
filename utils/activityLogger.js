const pool = require("../config/database");

const logActivity = async (user_id, action, entity_type, entity_id) => {
  try {
    await pool.query(
      "INSERT INTO activity_logs (user_id, action, entity_type, entity_id) VALUES ($1, $2, $3, $4)",
      [user_id, action, entity_type, entity_id]
    );
  } catch (error) {
    console.error("Error logging activity:", error);
  }
};

module.exports = { logActivity };
