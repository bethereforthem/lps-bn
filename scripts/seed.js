const fs = require("fs");
const path = require("path");
const pool = require("../config/database");
const bcrypt = require("bcryptjs");

const initializeDatabase = async () => {
  const client = await pool.connect();

  try {
    console.log("🔄 Starting database initialization...");

    // Read schema.sql file
    const schemaPath = path.join(__dirname, "../schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf8");

    // Execute schema
    console.log("📝 Creating tables...");
    await client.query(schema);
    console.log("✅ Tables created successfully");

    // Hash admin password
    const adminPassword = await bcrypt.hash("admin123", 10);

    // Insert admin user
    console.log("👤 Creating admin user...");
    await client.query(
      `INSERT INTO users (fname, lname, email, password_hash, role, is_active) 
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (email) DO NOTHING`,
      [
        "System",
        "Admin",
        "davidkayigamba2@gmail.com",
        adminPassword,
        "admin",
        true,
      ]
    );
    console.log(
      "✅ Admin user created: davidkayigamba2@gmail.com (password: admin123)"
    );

    // Insert sample lecturer
    const lecturerPassword = await bcrypt.hash("lecturer123", 10);
    const lecturerResult = await client.query(
      `INSERT INTO users (fname, lname, email, password_hash, role, is_active) 
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (email) DO NOTHING
       RETURNING user_id`,
      ["John", "Doe", "john.doe@lps.com", lecturerPassword, "lecturer", true]
    );
    console.log(
      "✅ Sample lecturer created: john.doe@lps.com (password: lecturer123)"
    );

    // Insert sample students
    const studentPassword = await bcrypt.hash("student123", 10);
    await client.query(
      `INSERT INTO users (fname, lname, email, password_hash, role, is_active) 
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (email) DO NOTHING`,
      ["Jane", "Smith", "jane.smith@lps.com", studentPassword, "student", true]
    );
    await client.query(
      `INSERT INTO users (fname, lname, email, password_hash, role, is_active) 
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (email) DO NOTHING`,
      [
        "Mike",
        "Johnson",
        "mike.johnson@lps.com",
        studentPassword,
        "student",
        true,
      ]
    );
    console.log("✅ Sample students created");
    console.log("   - jane.smith@lps.com (password: student123)");
    console.log("   - mike.johnson@lps.com (password: student123)");

    // Insert sample courses if lecturer exists
    if (lecturerResult.rows.length > 0) {
      const lecturerId = lecturerResult.rows[0].user_id;
      await client.query(
        `INSERT INTO courses (title, description, category, lecturer_id)
         VALUES ($1, $2, $3, $4)`,
        [
          "Introduction to Ethical Hacking",
          "Learn the basics of ethical hacking and penetration testing",
          "Cybersecurity",
          lecturerId,
        ]
      );
      await client.query(
        `INSERT INTO courses (title, description, category, lecturer_id)
         VALUES ($1, $2, $3, $4)`,
        [
          "Web Development Fundamentals",
          "Master HTML, CSS, and JavaScript for web development",
          "IT",
          lecturerId,
        ]
      );
      console.log("✅ Sample courses created");
    }

    console.log("\n✨ Database initialization completed successfully!");
    console.log("\n📋 Test Credentials:");
    console.log("   Admin:");
    console.log("      Email: davidkayigamba2@gmail.com");
    console.log("      Password: admin123");
    console.log("   Lecturer:");
    console.log("      Email: john.doe@lps.com");
    console.log("      Password: lecturer123");
    console.log("   Students:");
    console.log("      Email: jane.smith@lps.com");
    console.log("      Email: mike.johnson@lps.com");
    console.log("      Password: student123\n");
  } catch (error) {
    console.error("❌ Error initializing database:", error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
};

initializeDatabase();
