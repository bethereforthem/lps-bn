// const express = require("express");
// const {
//   createQuiz,
//   getCourseQuizzes,
//   getQuizById,
//   deleteQuiz,
//   addQuestion,
//   getQuestion,
//   updateQuestion,
//   deleteQuestion,
// } = require("../controllers/quizController");
// const { authenticate, authorize } = require("../middleware/auth");
// const { validate } = require("../middleware/validation");
// const Joi = require("joi");

// const router = express.Router();

// const quizSchema = Joi.object({
//   course_id: Joi.number().required(),
//   title: Joi.string().required(),
// });

// const questionSchema = Joi.object({
//   question_text: Joi.string().required(),
//   correct_answer: Joi.string().required(),
//   options: Joi.array().items(Joi.string()).required(),
// });

// /**
//  * @swagger
//  * /api/quizzes:
//  *   post:
//  *     summary: Create a quiz
//  *     tags: [Quizzes]
//  *     security:
//  *       - bearerAuth: []
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               course_id:
//  *                 type: integer
//  *               title:
//  *                 type: string
//  *     responses:
//  *       201:
//  *         description: Quiz created
//  */
// router.post(
//   "/",
//   authenticate,
//   authorize("lecturer", "admin"),
//   validate(quizSchema),
//   createQuiz
// );

// /**
//  * @swagger
//  * /api/quizzes/course/{course_id}:
//  *   get:
//  *     summary: Get quizzes for a course
//  *     tags: [Quizzes]
//  *     parameters:
//  *       - in: path
//  *         name: course_id
//  *         required: true
//  *         schema:
//  *           type: integer
//  *     responses:
//  *       200:
//  *         description: List of quizzes
//  */
// router.get("/course/:course_id", getCourseQuizzes);

// /**
//  * @swagger
//  * /api/quizzes/{quiz_id}:
//  *   get:
//  *     summary: Get quiz with questions
//  *     tags: [Quizzes]
//  *     parameters:
//  *       - in: path
//  *         name: quiz_id
//  *         required: true
//  *         schema:
//  *           type: integer
//  *     responses:
//  *       200:
//  *         description: Quiz details with questions
//  */
// router.get("/:quiz_id", getQuizById);

// /**
//  * @swagger
//  * /api/quizzes/{quiz_id}:
//  *   delete:
//  *     summary: Delete quiz
//  *     tags: [Quizzes]
//  *     security:
//  *       - bearerAuth: []
//  *     parameters:
//  *       - in: path
//  *         name: quiz_id
//  *         required: true
//  *         schema:
//  *           type: integer
//  *     responses:
//  *       200:
//  *         description: Quiz deleted
//  */
// router.delete("/:quiz_id", authenticate, deleteQuiz);

// /**
//  * @swagger
//  * /api/quizzes/{quiz_id}/questions:
//  *   post:
//  *     summary: Add question to quiz
//  *     tags: [Quizzes]
//  *     security:
//  *       - bearerAuth: []
//  *     parameters:
//  *       - in: path
//  *         name: quiz_id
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
//  *               question_text:
//  *                 type: string
//  *               correct_answer:
//  *                 type: string
//  *               options:
//  *                 type: array
//  *                 items:
//  *                   type: string
//  *     responses:
//  *       201:
//  *         description: Question added
//  */
// router.post(
//   "/:quiz_id/questions",
//   authenticate,
//   validate(questionSchema),
//   addQuestion
// );

// /**
//  * @swagger
//  * /api/quizzes/questions/{question_id}:
//  *   get:
//  *     summary: Get question details
//  *     tags: [Quizzes]
//  *     parameters:
//  *       - in: path
//  *         name: question_id
//  *         required: true
//  *         schema:
//  *           type: integer
//  *     responses:
//  *       200:
//  *         description: Question details
//  */
// router.get("/questions/:question_id", getQuestion);

// /**
//  * @swagger
//  * /api/quizzes/questions/{question_id}:
//  *   put:
//  *     summary: Update question
//  *     tags: [Quizzes]
//  *     security:
//  *       - bearerAuth: []
//  *     parameters:
//  *       - in: path
//  *         name: question_id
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
//  *               question_text:
//  *                 type: string
//  *               correct_answer:
//  *                 type: string
//  *               options:
//  *                 type: array
//  *                 items:
//  *                   type: string
//  *     responses:
//  *       200:
//  *         description: Question updated
//  */
// router.put(
//   "/questions/:question_id",
//   authenticate,
//   validate(questionSchema),
//   updateQuestion
// );

// /**
//  * @swagger
//  * /api/quizzes/questions/{question_id}:
//  *   delete:
//  *     summary: Delete question
//  *     tags: [Quizzes]
//  *     security:
//  *       - bearerAuth: []
//  *     parameters:
//  *       - in: path
//  *         name: question_id
//  *         required: true
//  *         schema:
//  *           type: integer
//  *     responses:
//  *       200:
//  *         description: Question deleted
//  */
// router.delete("/questions/:question_id", authenticate, deleteQuestion);

// module.exports = router;

const express = require("express");
const {
  createQuiz,
  getCourseQuizzes,
  getQuizById,
  deleteQuiz,
  addQuestion,
  getQuestion,
  updateQuestion,
  deleteQuestion,
} = require("../controllers/quizController");
const { authenticate, authorize } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const Joi = require("joi");

const router = express.Router();

const quizSchema = Joi.object({
  course_id: Joi.number().required(),
  title: Joi.string().required(),
});

const questionSchema = Joi.object({
  question_text: Joi.string().required(),
  correct_answer: Joi.string().required(),
  options: Joi.array().items(Joi.string()).required(),
});

/**
 * @swagger
 * /api/quizzes:
 *   post:
 *     summary: Create a quiz
 *     tags: [Quizzes]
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
 *     responses:
 *       201:
 *         description: Quiz created
 */
router.post(
  "/",
  authenticate,
  authorize("lecturer", "admin"),
  validate(quizSchema),
  createQuiz
);

/**
 * @swagger
 * /api/quizzes/course/{course_id}:
 *   get:
 *     summary: Get quizzes for a course
 *     tags: [Quizzes]
 *     parameters:
 *       - in: path
 *         name: course_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of quizzes
 */
router.get("/course/:course_id", getCourseQuizzes);

/**
 * @swagger
 * /api/quizzes/{quiz_id}/questions:
 *   post:
 *     summary: Add question to quiz
 *     tags: [Quizzes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: quiz_id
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
 *               question_text:
 *                 type: string
 *               correct_answer:
 *                 type: string
 *               options:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Question added
 */
router.post(
  "/:quiz_id/questions",
  authenticate,
  validate(questionSchema),
  addQuestion
);

/**
 * @swagger
 * /api/quizzes/{quiz_id}:
 *   get:
 *     summary: Get quiz with questions
 *     tags: [Quizzes]
 *     parameters:
 *       - in: path
 *         name: quiz_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Quiz details with questions
 */
router.get("/:quiz_id", getQuizById);

/**
 * @swagger
 * /api/quizzes/questions/{question_id}:
 *   get:
 *     summary: Get question details
 *     tags: [Quizzes]
 *     parameters:
 *       - in: path
 *         name: question_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Question details
 */
router.get("/questions/:question_id", getQuestion);

/**
 * @swagger
 * /api/quizzes/questions/{question_id}:
 *   put:
 *     summary: Update question
 *     tags: [Quizzes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: question_id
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
 *               question_text:
 *                 type: string
 *               correct_answer:
 *                 type: string
 *               options:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Question updated
 */
router.put(
  "/questions/:question_id",
  authenticate,
  validate(questionSchema),
  updateQuestion
);

/**
 * @swagger
 * /api/quizzes/questions/{question_id}:
 *   delete:
 *     summary: Delete question
 *     tags: [Quizzes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: question_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Question deleted
 */
router.delete("/questions/:question_id", authenticate, deleteQuestion);

/**
 * @swagger
 * /api/quizzes/{quiz_id}:
 *   delete:
 *     summary: Delete quiz
 *     tags: [Quizzes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: quiz_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Quiz deleted
 */
router.delete("/:quiz_id", authenticate, deleteQuiz);

module.exports = router;