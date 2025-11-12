const pool = require("../config/database");

class CommunityGroup {
  static async create(course_id, name, description, created_by) {
    const result = await pool.query(
      "INSERT INTO community_groups (course_id, name, description, created_by) VALUES ($1, $2, $3, $4) RETURNING *",
      [course_id, name, description, created_by]
    );
    return result.rows[0];
  }

  static async findById(group_id) {
    const result = await pool.query(
      `SELECT cg.*, c.title as course_title, u.fname as creator_fname, u.lname as creator_lname 
       FROM community_groups cg 
       JOIN courses c ON cg.course_id = c.course_id 
       JOIN users u ON cg.created_by = u.user_id 
       WHERE cg.group_id = $1`,
      [group_id]
    );
    return result.rows[0];
  }

  static async getAll() {
    const result = await pool.query(
      `SELECT cg.*, c.title as course_title 
       FROM community_groups cg 
       JOIN courses c ON cg.course_id = c.course_id 
       ORDER BY cg.created_at DESC`
    );
    return result.rows;
  }

  static async getByCourse(course_id) {
    const result = await pool.query(
      "SELECT * FROM community_groups WHERE course_id = $1 ORDER BY created_at DESC",
      [course_id]
    );
    return result.rows;
  }

  static async joinGroup(group_id, user_id) {
    const result = await pool.query(
      "INSERT INTO group_members (group_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING *",
      [group_id, user_id]
    );

    if (result.rows.length > 0) {
      await pool.query(
        "UPDATE community_groups SET member_count = member_count + 1 WHERE group_id = $1",
        [group_id]
      );
    }

    return result.rows[0];
  }

  static async leaveGroup(group_id, user_id) {
    const result = await pool.query(
      "DELETE FROM group_members WHERE group_id = $1 AND user_id = $2 RETURNING *",
      [group_id, user_id]
    );

    if (result.rows.length > 0) {
      await pool.query(
        "UPDATE community_groups SET member_count = GREATEST(member_count - 1, 0) WHERE group_id = $1",
        [group_id]
      );
    }

    return result.rows[0];
  }

  static async getGroupMembers(group_id) {
    const result = await pool.query(
      `SELECT u.user_id, u.fname, u.lname, u.email, u.role, gm.joined_at 
       FROM group_members gm 
       JOIN users u ON gm.user_id = u.user_id 
       WHERE gm.group_id = $1 ORDER BY gm.joined_at DESC`,
      [group_id]
    );
    return result.rows;
  }

  static async getUserGroups(user_id) {
    const result = await pool.query(
      `SELECT cg.*, c.title as course_title 
       FROM group_members gm 
       JOIN community_groups cg ON gm.group_id = cg.group_id 
       JOIN courses c ON cg.course_id = c.course_id 
       WHERE gm.user_id = $1 ORDER BY gm.joined_at DESC`,
      [user_id]
    );
    return result.rows;
  }
}

module.exports = CommunityGroup;
