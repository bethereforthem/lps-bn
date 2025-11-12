// const express = require("express");
// const {
//   submitAssignment,
//   getAssignmentSubmissions,
//   getMySubmissions,
//   gradeSubmission,
// } = require("../controllers/submissionController");
// const { authenticate, authorize } = require("../middleware/auth");
// const { validate } = require("../middleware/validation");
// const Joi = require("joi");

// const router = express.Router();

// const submitSchema = Joi.object({
//   assignment_id: Joi.number().required(),
//   file_url: Joi.string().required(),
// });

// const gradeSchema = Joi.object({
//   grade: Joi.number().min(0).max(100).required(),
//   feedback: Joi.string(),
// });

// /**
//  * @swagger
//  * /api/submissions:
//  *   post:
//  *     summary: Submit an assignment
//  *     tags: [Submissions]
//  *     security:
//  *       - bearerAuth: []
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               assignment_id:
//  *                 type: integer
//  *               file_url:
//  *                 type: string
//  *     responses:
//  *       201:
//  *         description: Assignment submitted
//  */
// router.post(
//   "/",
//   authenticate,
//   authorize("student"),
//   validate(submitSchema),
//   submitAssignment
// );

// /**
//  * @swagger
//  * /api/submissions/my-submissions:
//  *   get:
//  *     summary: Get my submissions
//  *     tags: [Submissions]
//  *     security:
//  *       - bearerAuth: []
//  *     responses:
//  *       200:
//  *         description: List of student submissions
//  */
// router.get(
//   "/my-submissions",
//   authenticate,
//   authorize("student"),
//   getMySubmissions
// );

// /**
//  * @swagger
//  * /api/submissions/assignment/{assignment_id}:
//  *   get:
//  *     summary: Get submissions for an assignment
//  *     tags: [Submissions]
//  *     security:
//  *       - bearerAuth: []
//  *     parameters:
//  *       - in: path
//  *         name: assignment_id
//  *         required: true
//  *         schema:
//  *           type: integer
//  *     responses:
//  *       200:
//  *         description: List of submissions
//  */
// router.get(
//   "/assignment/:assignment_id",
//   authenticate,
//   getAssignmentSubmissions
// );

// /**
//  * @swagger
//  * /api/submissions/{submission_id}/grade:
//  *   put:
//  *     summary: Grade a submission
//  *     tags: [Submissions]
//  *     security:
//  *       - bearerAuth: []
//  *     parameters:
//  *       - in: path
//  *         name: submission_id
//  *         required: true
//  *         schema:
//  *           type: integer
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               grade:
//  *                 type: number
//  *               feedback:
//  *                 type: string
//  *     responses:
//  *       200:
//  *         description: Submission graded
//  */
// router.put(
//   "/:submission_id/grade",
//   authenticate,
//   validate(gradeSchema),
//   gradeSubmission
// );

// module.exports = router;

const express = require("express");
const {
  submitAssignment,
  getAssignmentSubmissions,
  getMySubmissions,
  gradeSubmission,
} = require("../controllers/submissionController");
const { authenticate, authorize } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const Joi = require("joi");

const router = express.Router();

const submitSchema = Joi.object({
  assignment_id: Joi.number().required(),
  file_url: Joi.string().required(),
});

const gradeSchema = Joi.object({
  grade: Joi.number().min(0).max(100).required(),
  feedback: Joi.string(),
});

/**
 * @swagger
 * /api/submissions:
 *   post:
 *     summary: Submit an assignment
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               assignment_id:
 *                 type: integer
 *               file_url:
 *                 type: string
 *     responses:
 *       201:
 *         description: Assignment submitted
 */
router.post(
  "/",
  authenticate,
  authorize("student"),
  validate(submitSchema),
  submitAssignment
);

/**
 * @swagger
 * /api/submissions/my-submissions:
 *   get:
 *     summary: Get my submissions
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of student submissions
 */
router.get(
  "/my-submissions",
  authenticate,
  authorize("student"),
  getMySubmissions
);

/**
 * @swagger
 * /api/submissions/assignment/{assignment_id}:
 *   get:
 *     summary: Get submissions for an assignment
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: assignment_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of submissions
 */
router.get(
  "/assignment/:assignment_id",
  authenticate,
  getAssignmentSubmissions
);

/**
 * @swagger
 * /api/submissions/{submission_id}/grade:
 *   put:
 *     summary: Grade a submission
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: submission_id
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
 *               grade:
 *                 type: number
 *               feedback:
 *                 type: string
 *     responses:
 *       200:
 *         description: Submission graded
 */
router.put(
  "/:submission_id/grade",
  authenticate,
  validate(gradeSchema),
  gradeSubmission
);

module.exports = router;
