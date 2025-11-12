// const express = require("express");
// const cors = require("cors");
// const helmet = require("helmet");
// const swaggerUi = require("swagger-ui-express");
// const swaggerSpec = require("./config/swagger");
// require("dotenv").config();

// const app = express();

// // Middleware
// app.use(helmet());
// app.use(cors());
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // Swagger Documentation
// app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// // Routes
// app.use("/api/auth", require("./routes/auth"));
// app.use("/api/courses", require("./routes/courses"));
// app.use("/api/enrollments", require("./routes/enrollments"));
// app.use("/api/assignments", require("./routes/assignments"));
// app.use("/api/submissions", require("./routes/submissions"));
// app.use("/api/quizzes", require("./routes/quizzes"));
// app.use("/api/admin", require("./routes/admin"));
// app.use("/api/lecturer", require("./routes/lecturer"));
// app.use("/api/student", require("./routes/student"));

// // Health Check
// app.get("/api/health", (req, res) => {
//   res.json({
//     message: "Server is running",
//     timestamp: new Date().toISOString(),
//   });
// });

// // 404 Handler
// app.use((req, res) => {
//   res.status(404).json({ error: "Route not found" });
// });

// // Error Handling Middleware
// app.use((err, req, res, next) => {
//   const statusCode = err.statusCode || 500;
//   res.status(statusCode).json({
//     error: err.message || "Internal Server Error",
//     statusCode,
//   });
// });

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`✅ Server running on http://localhost:${PORT}`);
//   console.log(`📚 API Docs: http://localhost:${PORT}/api-docs`);
// });

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");
require("dotenv").config();

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger Documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ==================== EXISTING ROUTES ====================
app.use("/api/auth", require("./routes/auth"));
app.use("/api/courses", require("./routes/courses"));
app.use("/api/enrollments", require("./routes/enrollments"));
app.use("/api/assignments", require("./routes/assignments"));
app.use("/api/submissions", require("./routes/submissions"));
app.use("/api/quizzes", require("./routes/quizzes"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/lecturer", require("./routes/lecturer"));
app.use("/api/student", require("./routes/student"));

// ==================== ✨ NEW ROUTES FOR SOCIAL FEATURES ====================
app.use("/api/social", require("./routes/social"));
app.use("/api/help", require("./routes/help"));
app.use("/api/groups", require("./routes/groups"));
app.use("/api/notifications", require("./routes/notifications"));
app.use("/api/applications", require("./routes/applications"));

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    message: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error Handling Middleware
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || "Internal Server Error",
    statusCode,
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📚 API Docs: http://localhost:${PORT}/api-docs`);
  console.log(`\n🆕 New Features Added:`);
  console.log(`   - Social Community: /api/social`);
  console.log(`   - Help System: /api/help`);
  console.log(`   - Community Groups: /api/groups`);
  console.log(`   - Notifications: /api/notifications`);
  console.log(`   - Student Applications: /api/applications`);
});
