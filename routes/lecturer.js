const express = require("express");
const {
  getMyCoursesWithStats,
  uploadMaterial,
  getCourseMaterials,
  getCourseDiscussions,
  replyToDiscussion,
  trackStudentProgress,
} = require("../controllers/lecturerController");
const { authenticate, authorize } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const Joi = require("joi");

const router = express.Router();

const materialSchema = Joi.object({
  course_id: Joi.number().required(),
  title: Joi.string().required(),
  file_url: Joi.string().uri().required(),
  file_type: Joi.string()
    .valid("video", "pdf", "ppt", "doc", "code", "youtube")
    .required(),
});

const replySchema = Joi.object({
  content: Joi.string().required(),
});

/**
 * @swagger
 * /api/lecturer/my-courses:
 *   get:
 *     summary: Get my courses with statistics
 *     tags: [Lecturer]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lecturer's courses with stats
 */
router.get(
  "/my-courses",
  authenticate,
  authorize("lecturer"),
  getMyCoursesWithStats
);

/**
 * @swagger
 * /api/lecturer/materials:
 *   post:
 *     summary: Upload course material
 *     tags: [Lecturer]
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
 *               title:
 *                 type: string
 *               file_url:
 *                 type: string
 *               file_type:
 *                 type: string
 *                 enum: [video, pdf, ppt, doc, code, youtube]
 *     responses:
 *       201:
 *         description: Material uploaded
 */
router.post(
  "/materials",
  authenticate,
  authorize("lecturer"),
  validate(materialSchema),
  uploadMaterial
);

/**
 * @swagger
 * /api/lecturer/materials/{course_id}:
 *   get:
 *     summary: Get course materials
 *     tags: [Lecturer]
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
 *         description: List of materials
 */
router.get(
  "/materials/:course_id",
  authenticate,
  authorize("lecturer"),
  getCourseMaterials
);

/**
 * @swagger
 * /api/lecturer/discussions/{course_id}:
 *   get:
 *     summary: Get course discussions/Q&A
 *     tags: [Lecturer]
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
 *         description: Course discussions with comments
 */
router.get(
  "/discussions/:course_id",
  authenticate,
  authorize("lecturer"),
  getCourseDiscussions
);

/**
 * @swagger
 * /api/lecturer/discussions/{discussion_id}/reply:
 *   post:
 *     summary: Reply to a discussion/question
 *     tags: [Lecturer]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: discussion_id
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
 *               content:
 *                 type: string
 *     responses:
 *       201:
 *         description: Reply added
 */
router.post(
  "/discussions/:discussion_id/reply",
  authenticate,
  authorize("lecturer"),
  validate(replySchema),
  replyToDiscussion
);

/**
 * @swagger
 * /api/lecturer/courses/{course_id}/progress:
 *   get:
 *     summary: Track student progress in course
 *     tags: [Lecturer]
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
 *         description: Student progress details
 */
router.get(
  "/courses/:course_id/progress",
  authenticate,
  authorize("lecturer"),
  trackStudentProgress
);

module.exports = router;
