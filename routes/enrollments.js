const express = require("express");
const {
  enrollCourse,
  unenrollCourse,
  getMyEnrollments,
  getCourseEnrollments,
} = require("../controllers/enrollmentController");
const { authenticate, authorize } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const Joi = require("joi");

const router = express.Router();

const enrollSchema = Joi.object({
  course_id: Joi.number().required(),
});

/**
 * @swagger
 * /api/enrollments/enroll:
 *   post:
 *     summary: Enroll in a course
 *     tags: [Enrollments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               course_id:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Enrolled successfully
 */
router.post(
  "/enroll",
  authenticate,
  authorize("student"),
  validate(enrollSchema),
  enrollCourse
);

/**
 * @swagger
 * /api/enrollments/my-courses:
 *   get:
 *     summary: Get student's enrolled courses
 *     tags: [Enrollments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of enrolled courses
 */
router.get("/my-courses", authenticate, authorize("student"), getMyEnrollments);

/**
 * @swagger
 * /api/enrollments/unenroll/{course_id}:
 *   delete:
 *     summary: Unenroll from a course
 *     tags: [Enrollments]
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
 *         description: Unenrolled successfully
 */
router.delete(
  "/unenroll/:course_id",
  authenticate,
  authorize("student"),
  unenrollCourse
);

/**
 * @swagger
 * /api/enrollments/course/{course_id}/students:
 *   get:
 *     summary: Get students enrolled in a course
 *     tags: [Enrollments]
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
 *         description: List of enrolled students
 */
router.get("/course/:course_id/students", authenticate, getCourseEnrollments);

module.exports = router;
