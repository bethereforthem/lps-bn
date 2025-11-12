// const express = require("express");
// const {
//   register,
//   login,
//   getMe,
//   getProfile,
//   verifyOTP,
//   resendOTP,
// } = require("../controllers/authController");
// const { authenticate } = require("../middleware/auth");
// const { validate } = require("../middleware/validation");
// const Joi = require("joi");

// const router = express.Router();

// const registerSchema = Joi.object({
//   fname: Joi.string().required(),
//   lname: Joi.string().required(),
//   email: Joi.string().email().required(),
//   password: Joi.string().min(6).required(),
//   role: Joi.string().valid("admin", "lecturer", "student"),
// });

// const loginSchema = Joi.object({
//   email: Joi.string().email().required(),
//   password: Joi.string().required(),
// });

// const verifyOTPSchema = Joi.object({
//   email: Joi.string().email().required(),
//   otp: Joi.string().length(6).required(),
// });

// const resendOTPSchema = Joi.object({
//   email: Joi.string().email().required(),
// });

// /**
//  * @swagger
//  * /api/auth/register:
//  *   post:
//  *     summary: Register a new user with OTP verification
//  *     tags: [Auth]
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               fname:
//  *                 type: string
//  *               lname:
//  *                 type: string
//  *               email:
//  *                 type: string
//  *               password:
//  *                 type: string
//  *               role:
//  *                 type: string
//  *                 enum: [admin, lecturer, student]
//  *     responses:
//  *       201:
//  *         description: User registered, OTP sent to email
//  */
// router.post("/register", validate(registerSchema), register);

// /**
//  * @swagger
//  * /api/auth/verify-otp:
//  *   post:
//  *     summary: Verify email with OTP
//  *     tags: [Auth]
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               email:
//  *                 type: string
//  *               otp:
//  *                 type: string
//  *     responses:
//  *       200:
//  *         description: Email verified successfully
//  */
// router.post("/verify-otp", validate(verifyOTPSchema), verifyOTP);

// /**
//  * @swagger
//  * /api/auth/resend-otp:
//  *   post:
//  *     summary: Resend OTP to email
//  *     tags: [Auth]
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               email:
//  *                 type: string
//  *     responses:
//  *       200:
//  *         description: OTP resent successfully
//  */
// router.post("/resend-otp", validate(resendOTPSchema), resendOTP);

// /**
//  * @swagger
//  * /api/auth/login:
//  *   post:
//  *     summary: Login user
//  *     tags: [Auth]
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               email:
//  *                 type: string
//  *               password:
//  *                 type: string
//  *     responses:
//  *       200:
//  *         description: Login successful
//  */
// router.post("/login", validate(loginSchema), login);

// /**
//  * @swagger
//  * /api/auth/me:
//  *   get:
//  *     summary: Get current user profile
//  *     tags: [Auth]
//  *     security:
//  *       - bearerAuth: []
//  *     responses:
//  *       200:
//  *         description: User data retrieved
//  */
// router.get("/me", authenticate, getMe);

// /**
//  * @swagger
//  * /api/auth/profile/{user_id}:
//  *   get:
//  *     summary: Get user profile by ID
//  *     tags: [Auth]
//  *     parameters:
//  *       - in: path
//  *         name: user_id
//  *         required: true
//  *         schema:
//  *           type: integer
//  *     responses:
//  *       200:
//  *         description: User profile retrieved
//  */
// router.get("/profile/:user_id", getProfile);

// module.exports = router;

const express = require("express");
const {
  register,
  login,
  logout,
  getMe,
  getProfile,
  verifyOTP,
  resendOTP,
  forgotPassword,
  verifyResetOTP,
  resetPassword,
} = require("../controllers/authController");
const { authenticate } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const Joi = require("joi");

const router = express.Router();

const registerSchema = Joi.object({
  fname: Joi.string().required(),
  lname: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  confirmPassword: Joi.string()
    .min(6)
    .required()
    .valid(Joi.ref("password"))
    .messages({ "any.only": "Passwords must match" }),
  role: Joi.string().valid("admin", "lecturer", "student"),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const verifyOTPSchema = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(6).required(),
});

const resendOTPSchema = Joi.object({
  email: Joi.string().email().required(),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

const verifyResetOTPSchema = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(6).required(),
});

const resetPasswordSchema = Joi.object({
  resetToken: Joi.string().required(),
  newPassword: Joi.string().min(6).required(),
  confirmPassword: Joi.string()
    .min(6)
    .required()
    .valid(Joi.ref("newPassword"))
    .messages({ "any.only": "Passwords must match" }),
});

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user with password confirmation
 *     tags: [Auth]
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
 *               confirmPassword:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [admin, lecturer, student]
 *     responses:
 *       201:
 *         description: User registered, OTP sent to email
 */
router.post("/register", validate(registerSchema), register);

/**
 * @swagger
 * /api/auth/verify-otp:
 *   post:
 *     summary: Verify email with OTP
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               otp:
 *                 type: string
 *     responses:
 *       200:
 *         description: Email verified successfully
 */
router.post("/verify-otp", validate(verifyOTPSchema), verifyOTP);

/**
 * @swagger
 * /api/auth/resend-otp:
 *   post:
 *     summary: Resend OTP to email
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: OTP resent successfully
 */
router.post("/resend-otp", validate(resendOTPSchema), resendOTP);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post("/login", validate(loginSchema), login);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Logout and blacklist token
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logged out successfully
 */
router.post("/logout", authenticate, logout);

/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     summary: Request password reset OTP
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: OTP sent to email
 */
router.post("/forgot-password", validate(forgotPasswordSchema), forgotPassword);

/**
 * @swagger
 * /api/auth/verify-reset-otp:
 *   post:
 *     summary: Verify OTP for password reset
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               otp:
 *                 type: string
 *     responses:
 *       200:
 *         description: OTP verified, reset token provided
 */
router.post(
  "/verify-reset-otp",
  validate(verifyResetOTPSchema),
  verifyResetOTP
);

/**
 * @swagger
 * /api/auth/reset-password:
 *   post:
 *     summary: Reset password with token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               resetToken:
 *                 type: string
 *               newPassword:
 *                 type: string
 *               confirmPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password reset successfully
 */
router.post("/reset-password", validate(resetPasswordSchema), resetPassword);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get current user profile
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User data retrieved
 */
router.get("/me", authenticate, getMe);

/**
 * @swagger
 * /api/auth/profile/{user_id}:
 *   get:
 *     summary: Get user profile by ID
 *     tags: [Auth]
 *     parameters:
 *       - in: path
 *         name: user_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User profile retrieved
 */
router.get("/profile/:user_id", getProfile);

module.exports = router;
