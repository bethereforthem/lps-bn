const express = require("express");
const {
  createAssignment,
  getCourseAssignments,
  getAssignmentById,
  updateAssignment,
  deleteAssignment,
} = require("../controllers/assignmentController");
const { authenticate, authorize } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const Joi = require("joi");

const router = express.Router();

const assignmentSchema = Joi.object({
  course_id: Joi.number().required(),
  title: Joi.string().required(),
  description: Joi.string(),
  due_date: Joi.date().iso(),
});

const updateAssignmentSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string(),
  due_date: Joi.date().iso(),
});

/**
 * @swagger
 * /api/assignments:
 *   post:
 *     summary: Create assignment
 *     tags: [Assignments]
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
 *               description:
 *                 type: string
 *               due_date:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Assignment created
 */
router.post(
  "/",
  authenticate,
  authorize("lecturer", "admin"),
  validate(assignmentSchema),
  createAssignment
);

/**
 * @swagger
 * /api/assignments/course/{course_id}:
 *   get:
 *     summary: Get assignments for a course
 *     tags: [Assignments]
 *     parameters:
 *       - in: path
 *         name: course_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of assignments
 */
router.get("/course/:course_id", getCourseAssignments);

/**
 * @swagger
 * /api/assignments/{assignment_id}:
 *   get:
 *     summary: Get assignment by ID
 *     tags: [Assignments]
 *     parameters:
 *       - in: path
 *         name: assignment_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Assignment details
 */
router.get("/:assignment_id", getAssignmentById);

/**
 * @swagger
 * /api/assignments/{assignment_id}:
 *   put:
 *     summary: Update assignment
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: assignment_id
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
 *               due_date:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Assignment updated
 */
router.put(
  "/:assignment_id",
  authenticate,
  validate(updateAssignmentSchema),
  updateAssignment
);

/**
 * @swagger
 * /api/assignments/{assignment_id}:
 *   delete:
 *     summary: Delete assignment
 *     tags: [Assignments]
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
 *         description: Assignment deleted
 */
router.delete("/:assignment_id", authenticate, deleteAssignment);

module.exports = router;
