const express = require("express");
const {
  submitApplication,
  getAllApplications,
  getApplicationById,
  reviewApplication,
  sendAcceptanceEmail,
  sendRejectionEmail,
  addDocument,
} = require("../controllers/applicationController");
const { authenticate, authorize } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const Joi = require("joi");

const router = express.Router();

const applicationSchema = Joi.object({
  fname: Joi.string().required(),
  lname: Joi.string().required(),
  email: Joi.string().email().required(),
  phone: Joi.string(),
  address: Joi.string(),
  date_of_birth: Joi.date().iso(),
  education_level: Joi.string(),
  previous_institution: Joi.string(),
  course_interest: Joi.string(),
  motivation_letter: Joi.string(),
  cv_url: Joi.string().uri(),
  transcript_url: Joi.string().uri(),
  id_document_url: Joi.string().uri(),
});

const reviewSchema = Joi.object({
  status: Joi.string()
    .valid("pending", "under_review", "accepted", "rejected")
    .required(),
  review_notes: Joi.string(),
});

const emailSchema = Joi.object({
  custom_message: Joi.string(),
});

const documentSchema = Joi.object({
  document_type: Joi.string().required(),
  document_url: Joi.string().uri().required(),
});

/**
 * @swagger
 * /api/applications:
 *   post:
 *     summary: Submit student application (Public)
 *     tags: [Applications]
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
 *               phone:
 *                 type: string
 *               address:
 *                 type: string
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *               education_level:
 *                 type: string
 *               previous_institution:
 *                 type: string
 *               course_interest:
 *                 type: string
 *               motivation_letter:
 *                 type: string
 *               cv_url:
 *                 type: string
 *               transcript_url:
 *                 type: string
 *               id_document_url:
 *                 type: string
 *     responses:
 *       201:
 *         description: Application submitted
 */
router.post("/", validate(applicationSchema), submitApplication);

/**
 * @swagger
 * /api/applications:
 *   get:
 *     summary: Get all applications (Admin only)
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, under_review, accepted, rejected]
 *     responses:
 *       200:
 *         description: List of applications
 */
router.get("/", authenticate, authorize("admin"), getAllApplications);

/**
 * @swagger
 * /api/applications/{application_id}:
 *   get:
 *     summary: Get application by ID (Admin only)
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: application_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Application details
 */
router.get(
  "/:application_id",
  authenticate,
  authorize("admin"),
  getApplicationById
);

/**
 * @swagger
 * /api/applications/{application_id}/review:
 *   put:
 *     summary: Review application (Admin only)
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: application_id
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
 *                 enum: [pending, under_review, accepted, rejected]
 *               review_notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Application reviewed
 */
router.put(
  "/:application_id/review",
  authenticate,
  authorize("admin"),
  validate(reviewSchema),
  reviewApplication
);

/**
 * @swagger
 * /api/applications/{application_id}/accept:
 *   post:
 *     summary: Send acceptance email (Admin only)
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: application_id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               custom_message:
 *                 type: string
 *     responses:
 *       200:
 *         description: Email sent
 */
router.post(
  "/:application_id/accept",
  authenticate,
  authorize("admin"),
  validate(emailSchema),
  sendAcceptanceEmail
);

/**
 * @swagger
 * /api/applications/{application_id}/reject:
 *   post:
 *     summary: Send rejection email (Admin only)
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: application_id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               custom_message:
 *                 type: string
 *     responses:
 *       200:
 *         description: Email sent
 */
router.post(
  "/:application_id/reject",
  authenticate,
  authorize("admin"),
  validate(emailSchema),
  sendRejectionEmail
);

/**
 * @swagger
 * /api/applications/{application_id}/documents:
 *   post:
 *     summary: Add document to application
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: application_id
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
 *               document_type:
 *                 type: string
 *               document_url:
 *                 type: string
 *     responses:
 *       201:
 *         description: Document added
 */
router.post(
  "/:application_id/documents",
  authenticate,
  authorize("admin"),
  validate(documentSchema),
  addDocument
);

module.exports = router;
