// const express = require("express");
// const {
//   createCourse,
//   getAllCourses,
//   getCourseById,
//   getCategories,
//   getLecturerCourses,
//   updateCourse,
//   deleteCourse,
// } = require("../controllers/courseController");
// const { authenticate, authorize } = require("../middleware/auth");
// const { validate } = require("../middleware/validation");
// const Joi = require("joi");

// const router = express.Router();

// const courseSchema = Joi.object({
//   title: Joi.string().required(),
//   description: Joi.string(),
//   category: Joi.string(),
// });

// /**
//  * @swagger
//  * /api/courses:
//  *   post:
//  *     summary: Create a new course (Lecturer only)
//  *     tags: [Courses]
//  *     security:
//  *       - bearerAuth: []
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               title:
//  *                 type: string
//  *               description:
//  *                 type: string
//  *               category:
//  *                 type: string
//  *     responses:
//  *       201:
//  *         description: Course created
//  */
// router.post(
//   "/",
//   authenticate,
//   authorize("lecturer", "admin"),
//   validate(courseSchema),
//   createCourse
// );

// /**
//  * @swagger
//  * /api/courses:
//  *   get:
//  *     summary: Get all courses (with optional category filter)
//  *     tags: [Courses]
//  *     parameters:
//  *       - in: query
//  *         name: category
//  *         schema:
//  *           type: string
//  *     responses:
//  *       200:
//  *         description: List of courses
//  */
// router.get("/", getAllCourses);

// /**
//  * @swagger
//  * /api/courses/categories:
//  *   get:
//  *     summary: Get all course categories
//  *     tags: [Courses]
//  *     responses:
//  *       200:
//  *         description: List of categories
//  */
// router.get("/categories", getCategories);

// /**
//  * @swagger
//  * /api/courses/my-courses:
//  *   get:
//  *     summary: Get lecturer's courses
//  *     tags: [Courses]
//  *     security:
//  *       - bearerAuth: []
//  *     responses:
//  *       200:
//  *         description: Lecturer's courses
//  */
// router.get(
//   "/my-courses",
//   authenticate,
//   authorize("lecturer"),
//   getLecturerCourses
// );

// /**
//  * @swagger
//  * /api/courses/{course_id}:
//  *   get:
//  *     summary: Get course by ID
//  *     tags: [Courses]
//  *     parameters:
//  *       - in: path
//  *         name: course_id
//  *         required: true
//  *         schema:
//  *           type: integer
//  *     responses:
//  *       200:
//  *         description: Course details
//  */
// router.get("/:course_id", getCourseById);

// /**
//  * @swagger
//  * /api/courses/{course_id}:
//  *   put:
//  *     summary: Update course
//  *     tags: [Courses]
//  *     security:
//  *       - bearerAuth: []
//  *     parameters:
//  *       - in: path
//  *         name: course_id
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
//  *               title:
//  *                 type: string
//  *               description:
//  *                 type: string
//  *               category:
//  *                 type: string
//  *     responses:
//  *       200:
//  *         description: Course updated
//  */
// router.put("/:course_id", authenticate, validate(courseSchema), updateCourse);

// /**
//  * @swagger
//  * /api/courses/{course_id}:
//  *   delete:
//  *     summary: Delete course
//  *     tags: [Courses]
//  *     security:
//  *       - bearerAuth: []
//  *     parameters:
//  *       - in: path
//  *         name: course_id
//  *         required: true
//  *         schema:
//  *           type: integer
//  *     responses:
//  *       200:
//  *         description: Course deleted
//  */
// router.delete("/:course_id", authenticate, deleteCourse);

// module.exports = router;

const express = require("express");
const {
  createCourse,
  getAllCourses,
  getCourseById,
  getCategories,
  getLecturerCourses,
  updateCourse,
  deleteCourse,
} = require("../controllers/courseController");
const { authenticate, authorize } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const Joi = require("joi");

const router = express.Router();

const courseSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string(),
  category: Joi.string(),
});

/**
 * @swagger
 * /api/courses:
 *   post:
 *     summary: Create a new course (Lecturer only)
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *     responses:
 *       201:
 *         description: Course created
 */
router.post(
  "/",
  authenticate,
  authorize("lecturer", "admin"),
  validate(courseSchema),
  createCourse
);

/**
 * @swagger
 * /api/courses:
 *   get:
 *     summary: Get all courses (with optional category filter)
 *     tags: [Courses]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of courses
 */
router.get("/", getAllCourses);

/**
 * @swagger
 * /api/courses/categories:
 *   get:
 *     summary: Get all course categories
 *     tags: [Courses]
 *     responses:
 *       200:
 *         description: List of categories
 */
router.get("/categories", getCategories);

/**
 * @swagger
 * /api/courses/my-courses:
 *   get:
 *     summary: Get lecturer's courses
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lecturer's courses
 */
router.get(
  "/my-courses",
  authenticate,
  authorize("lecturer"),
  getLecturerCourses
);

/**
 * @swagger
 * /api/courses/{course_id}:
 *   get:
 *     summary: Get course by ID
 *     tags: [Courses]
 *     parameters:
 *       - in: path
 *         name: course_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Course details
 */
router.get("/:course_id", getCourseById);

/**
 * @swagger
 * /api/courses/{course_id}:
 *   put:
 *     summary: Update course
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: course_id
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
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *     responses:
 *       200:
 *         description: Course updated
 */
router.put("/:course_id", authenticate, validate(courseSchema), updateCourse);

/**
 * @swagger
 * /api/courses/{course_id}:
 *   delete:
 *     summary: Delete course
 *     tags: [Courses]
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
 *         description: Course deleted
 */
router.delete("/:course_id", authenticate, deleteCourse);

module.exports = router;
