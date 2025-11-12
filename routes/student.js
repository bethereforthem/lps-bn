const express = require("express");
const {
  createProfile,
  browseCourses,
  getCourseMaterials,
  askQuestion,
  replyToDiscussion,
  getCourseDiscussions,
  submitFeedback,
  getCourseFeedback,
} = require("../controllers/studentController");
const { authenticate, authorize } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const Joi = require("joi");

const router = express.Router();

const discussionSchema = Joi.object({
  course_id: Joi.number().required(),
  title: Joi.string().required(),
  content: Joi.string().required(),
});

const replySchema = Joi.object({
  content: Joi.string().required(),
});

const feedbackSchema = Joi.object({
  course_id: Joi.number().required(),
  rating: Joi.number().min(1).max(5).required(),
  comment: Joi.string(),
});

/**
 * @swagger
 * /api/student/profile:
 *   get:
 *     summary: Get student profile
 *     tags: [Student]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Student profile
 */
router.get("/profile", authenticate, authorize("student"), createProfile);

/**
 * @swagger
 * /api/student/browse-courses:
 *   get:
 *     summary: Browse available courses
 *     tags: [Student]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of available courses
 */
router.get(
  "/browse-courses",
  authenticate,
  authorize("student"),
  browseCourses
);

/**
 * @swagger
 * /api/student/courses/{course_id}/materials:
 *   get:
 *     summary: Get course materials
 *     tags: [Student]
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
 *         description: Course materials
 */
router.get(
  "/courses/:course_id/materials",
  authenticate,
  authorize("student"),
  getCourseMaterials
);

/**
 * @swagger
 * /api/student/ask-question:
 *   post:
 *     summary: Ask a question in course Q&A
 *     tags: [Student]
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
 *               content:
 *                 type: string
 *     responses:
 *       201:
 *         description: Question posted
 */
router.post(
  "/ask-question",
  authenticate,
  authorize("student"),
  validate(discussionSchema),
  askQuestion
);

/**
 * @swagger
 * /api/student/discussions/{course_id}:
 *   get:
 *     summary: Get course discussions
 *     tags: [Student]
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
 *         description: Course discussions
 */
router.get(
  "/discussions/:course_id",
  authenticate,
  authorize("student"),
  getCourseDiscussions
);

/**
 * @swagger
 * /api/student/discussions/{discussion_id}/reply:
 *   post:
 *     summary: Reply to a discussion
 *     tags: [Student]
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
  authorize("student"),
  validate(replySchema),
  replyToDiscussion
);

/**
 * @swagger
 * /api/student/feedback:
 *   post:
 *     summary: Submit course feedback and rating
 *     tags: [Student]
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
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               comment:
 *                 type: string
 *     responses:
 *       201:
 *         description: Feedback submitted
 */
router.post(
  "/feedback",
  authenticate,
  authorize("student"),
  validate(feedbackSchema),
  submitFeedback
);

/**
 * @swagger
 * /api/student/feedback/{course_id}:
 *   get:
 *     summary: Get course feedback and ratings
 *     tags: [Student]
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
 *         description: Course feedback
 */
router.get(
  "/feedback/:course_id",
  authenticate,
  authorize("student"),
  getCourseFeedback
);

module.exports = router;
