const express = require("express");
const {
  getSystemAnalytics,
  getAllUsers,
  toggleUserStatus,
  getCourseEnrollmentDetails,
  getDetailedCourseInfo,
  registerLecturer,
} = require("../controllers/adminController");
const { authenticate, authorize } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const Joi = require("joi");

const router = express.Router();

const lecturerSchema = Joi.object({
  fname: Joi.string().required(),
  lname: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

/**
 * @swagger
 * /api/admin/analytics:
 *   get:
 *     summary: Get system-wide analytics
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [all, week, month]
 *     responses:
 *       200:
 *         description: System analytics data
 */
router.get("/analytics", authenticate, authorize("admin"), getSystemAnalytics);

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: Get all users (filter by role)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [admin, lecturer, student]
 *     responses:
 *       200:
 *         description: List of users
 */
router.get("/users", authenticate, authorize("admin"), getAllUsers);

/**
 * @swagger
 * /api/admin/users/{user_id}/toggle:
 *   put:
 *     summary: Toggle user status (activate/disable)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: user_id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               is_active:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: User status toggled
 */
router.put(
  "/users/:user_id/toggle",
  authenticate,
  authorize("admin"),
  toggleUserStatus
);

/**
 * @swagger
 * /api/admin/courses/enrollments:
 *   get:
 *     summary: Get all courses with enrollment details
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Courses with enrollment data
 */
router.get(
  "/courses/enrollments",
  authenticate,
  authorize("admin"),
  getCourseEnrollmentDetails
);

/**
 * @swagger
 * /api/admin/courses/{course_id}:
 *   get:
 *     summary: Get detailed course information
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: course_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Detailed course info with students
 */
router.get(
  "/courses/:course_id",
  authenticate,
  authorize("admin"),
  getDetailedCourseInfo
);

/**
 * @swagger
 * /api/admin/lecturers/register:
 *   post:
 *     summary: Register a new lecturer (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fname:
 *                 type: string
 *               lname:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: Lecturer registered
 */
router.post(
  "/lecturers/register",
  authenticate,
  authorize("admin"),
  validate(lecturerSchema),
  registerLecturer
);

module.exports = router;
