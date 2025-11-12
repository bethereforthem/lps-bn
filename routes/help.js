const express = require("express");
const {
  createHelpRequest,
  getAllHelpRequests,
  getMyHelpRequests,
  getHelpRequestById,
  respondToHelp,
  updateHelpStatus,
  markAsSolution,
} = require("../controllers/helpController");
const { authenticate, authorize } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const Joi = require("joi");

const router = express.Router();

const helpRequestSchema = Joi.object({
  course_id: Joi.number(),
  title: Joi.string().required(),
  description: Joi.string().required(),
  priority: Joi.string().valid("low", "medium", "high"),
});

const helpResponseSchema = Joi.object({
  response_text: Joi.string().required(),
  is_solution: Joi.boolean(),
});

const statusSchema = Joi.object({
  status: Joi.string()
    .valid("open", "in_progress", "resolved", "closed")
    .required(),
});

/**
 * @swagger
 * /api/help/requests:
 *   post:
 *     summary: Create help request (Student)
 *     tags: [Help System]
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
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 *     responses:
 *       201:
 *         description: Help request created
 */
router.post(
  "/requests",
  authenticate,
  authorize("student"),
  validate(helpRequestSchema),
  createHelpRequest
);

/**
 * @swagger
 * /api/help/requests:
 *   get:
 *     summary: Get all help requests (with filters)
 *     tags: [Help System]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [open, in_progress, resolved, closed]
 *       - in: query
 *         name: course_id
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of help requests
 */
router.get("/requests", authenticate, getAllHelpRequests);

/**
 * @swagger
 * /api/help/requests/my-requests:
 *   get:
 *     summary: Get my help requests
 *     tags: [Help System]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Student's help requests
 */
router.get(
  "/requests/my-requests",
  authenticate,
  authorize("student"),
  getMyHelpRequests
);

/**
 * @swagger
 * /api/help/requests/{request_id}:
 *   get:
 *     summary: Get help request by ID with responses
 *     tags: [Help System]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: request_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Help request details
 */
router.get("/requests/:request_id", authenticate, getHelpRequestById);

/**
 * @swagger
 * /api/help/requests/{request_id}/respond:
 *   post:
 *     summary: Respond to help request
 *     tags: [Help System]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: request_id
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
 *               response_text:
 *                 type: string
 *               is_solution:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Response added
 */
router.post(
  "/requests/:request_id/respond",
  authenticate,
  validate(helpResponseSchema),
  respondToHelp
);

/**
 * @swagger
 * /api/help/requests/{request_id}/status:
 *   put:
 *     summary: Update help request status
 *     tags: [Help System]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: request_id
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
 *               status:
 *                 type: string
 *                 enum: [open, in_progress, resolved, closed]
 *     responses:
 *       200:
 *         description: Status updated
 */
router.put(
  "/requests/:request_id/status",
  authenticate,
  validate(statusSchema),
  updateHelpStatus
);

/**
 * @swagger
 * /api/help/responses/{response_id}/solution:
 *   put:
 *     summary: Mark response as solution
 *     tags: [Help System]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: response_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Marked as solution
 */
router.put("/responses/:response_id/solution", authenticate, markAsSolution);

module.exports = router;
