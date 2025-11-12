const pool = require("../config/database");
const User = require("../models/User");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const { AppError, catchAsync } = require("../utils/errorHandler");
const { logActivity } = require("../utils/activityLogger");
const { validate } = require("../middleware/validation");
const Joi = require("joi");

exports.getSystemAnalytics = catchAsync(async (req, res, next) => {
  const { period = "all" } = req.query;

  let dateFilter = "";
  if (period === "week") {
    dateFilter = "AND DATE(created_at) >= DATE_TRUNC('week', NOW())";
  } else if (period === "month") {
    dateFilter = "AND DATE(created_at) >= DATE_TRUNC('month', NOW())";
  }

  const totalStudents = await pool.query(
    `SELECT COUNT(*) as count FROM users WHERE role = 'student' ${dateFilter}`
  );

  const totalLecturers = await pool.query(
    `SELECT COUNT(*) as count FROM users WHERE role = 'lecturer' ${dateFilter}`
  );

  const totalCourses = await pool.query(
    `SELECT COUNT(*) as count FROM courses ${dateFilter}`
  );

  const totalEnrollments = await pool.query(
    `SELECT COUNT(*) as count FROM enrollments ${dateFilter}`
  );

  const coursesByEnrollment = await pool.query(
    `SELECT c.course_id, c.title, COUNT(e.enrollment_id) as enrollment_count 
     FROM courses c LEFT JOIN enrollments e ON c.course_id = e.course_id 
     GROUP BY c.course_id, c.title 
     ORDER BY enrollment_count DESC LIMIT 5`
  );

  const activeLecturers = await pool.query(
    `SELECT u.user_id, u.fname, u.lname, COUNT(c.course_id) as course_count 
     FROM users u LEFT JOIN courses c ON u.user_id = c.lecturer_id 
     WHERE u.role = 'lecturer' 
     GROUP BY u.user_id, u.fname, u.lname 
     ORDER BY course_count DESC LIMIT 5`
  );

  const recentActivity = await pool.query(
    `SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 10`
  );

  const courseMaterials = await pool.query(
    `SELECT COUNT(*) as count FROM course_materials ${dateFilter}`
  );

  const activeUsers = await pool.query(
    `SELECT COUNT(*) as count FROM users WHERE last_login IS NOT NULL ${dateFilter}`
  );

  res.json({
    totalStudents: parseInt(totalStudents.rows[0].count),
    totalLecturers: parseInt(totalLecturers.rows[0].count),
    totalCourses: parseInt(totalCourses.rows[0].count),
    totalEnrollments: parseInt(totalEnrollments.rows[0].count),
    courseMaterials: parseInt(courseMaterials.rows[0].count),
    activeUsers: parseInt(activeUsers.rows[0].count),
    topCourses: coursesByEnrollment.rows,
    activeLecturers: activeLecturers.rows,
    recentActivity: recentActivity.rows,
    period,
  });
});

exports.getAllUsers = catchAsync(async (req, res, next) => {
  const { role } = req.query;
  const users = await User.getAll(role);

  res.json({
    total: users.length,
    users,
  });
});

exports.toggleUserStatus = catchAsync(async (req, res, next) => {
  const { user_id } = req.params;
  const { is_active } = req.body;

  const user = await User.findById(user_id);
  if (!user) {
    return next(new AppError("User not found", 404));
  }

  const updatedUser = await User.toggleStatus(user_id, is_active);
  await logActivity(req.user.user_id, "TOGGLE_STATUS", "user", user_id);

  res.json({
    message: is_active ? "User activated" : "User disabled",
    user: updatedUser,
  });
});

exports.getCourseEnrollmentDetails = catchAsync(async (req, res, next) => {
  const result = await pool.query(
    `SELECT c.course_id, c.title, c.description, COUNT(e.enrollment_id) as total_enrollments,
     u.fname as lecturer_fname, u.lname as lecturer_lname
     FROM courses c 
     LEFT JOIN enrollments e ON c.course_id = e.course_id
     LEFT JOIN users u ON c.lecturer_id = u.user_id
     GROUP BY c.course_id, c.title, c.description, u.fname, u.lname
     ORDER BY total_enrollments DESC`
  );

  res.json({
    total: result.rows.length,
    courses: result.rows,
  });
});

exports.getDetailedCourseInfo = catchAsync(async (req, res, next) => {
  const { course_id } = req.params;

  const course = await Course.findById(course_id);
  if (!course) {
    return next(new AppError("Course not found", 404));
  }

  const students = await Enrollment.getCourseStudents(course_id);
  const materials = await pool.query(
    "SELECT COUNT(*) as count FROM course_materials WHERE course_id = $1",
    [course_id]
  );
  const assignments = await pool.query(
    "SELECT COUNT(*) as count FROM assignments WHERE course_id = $1",
    [course_id]
  );

  res.json({
    course,
    studentCount: students.length,
    students,
    materialCount: parseInt(materials.rows[0].count),
    assignmentCount: parseInt(assignments.rows[0].count),
  });
});

exports.registerLecturer = catchAsync(async (req, res, next) => {
  const { fname, lname, email, password } = req.body;
  const bcrypt = require("bcryptjs");

  // Check if lecturer exists
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    return next(new AppError("Email already registered", 400));
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const lecturer = await User.create(
    fname,
    lname,
    email,
    hashedPassword,
    "lecturer"
  );

  await logActivity(
    req.user.user_id,
    "REGISTER_LECTURER",
    "user",
    lecturer.user_id
  );

  res.status(201).json({
    message: "Lecturer registered successfully",
    lecturer,
  });
});
