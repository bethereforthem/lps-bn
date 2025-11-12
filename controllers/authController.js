

// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");
// const User = require("../models/User");
// const TokenBlacklist = require("../models/TokenBlacklist");
// const { AppError, catchAsync } = require("../utils/errorHandler");
// const { generateOTP, sendOTPEmail } = require("../utils/email");
// const { logActivity } = require("../utils/activityLogger");

// const generateToken = (user) => {
//   return jwt.sign(
//     { user_id: user.user_id, role: user.role, email: user.email },
//     process.env.JWT_SECRET,
//     { expiresIn: process.env.JWT_EXPIRE }
//   );
// };

// const getTokenExpiry = () => {
//   const expireTime = process.env.JWT_EXPIRE || "24h";
//   const hours = parseInt(expireTime.replace("h", ""));
//   return new Date(Date.now() + hours * 60 * 60 * 1000);
// };

// // ✅ REGISTER with Confirm Password
// exports.register = catchAsync(async (req, res, next) => {
//   const { fname, lname, email, password, confirmPassword, role } = req.body;

//   // Check password match
//   if (password !== confirmPassword) {
//     return next(new AppError("Passwords do not match", 400));
//   }

//   // Check if user exists
//   const existingUser = await User.findByEmail(email);
//   if (existingUser) {
//     return next(new AppError("Email already registered", 400));
//   }

//   // Hash password
//   const hashedPassword = await bcrypt.hash(password, 10);

//   // Create user
//   const user = await User.create(
//     fname,
//     lname,
//     email,
//     hashedPassword,
//     role || "student"
//   );

//   // Generate and send OTP
//   const otp = generateOTP();
//   const otpExpiry = new Date(Date.now() + process.env.OTP_EXPIRY * 60000);

//   await User.saveOTP(email, otp, otpExpiry);
//   const emailSent = await sendOTPEmail(email, otp);

//   if (!emailSent) {
//     return next(new AppError("Failed to send OTP email", 500));
//   }

//   await logActivity(user.user_id, "USER_REGISTERED", "user", user.user_id);

//   res.status(201).json({
//     message: "User registered successfully. OTP sent to email",
//     user_id: user.user_id,
//     email: user.email,
//     note: "Please verify your email using the OTP sent to your email address",
//   });
// });

// // ✅ VERIFY OTP
// exports.verifyOTP = catchAsync(async (req, res, next) => {
//   const { email, otp } = req.body;

//   // Verify OTP
//   const user = await User.verifyOTP(email, otp);
//   if (!user) {
//     return next(new AppError("Invalid or expired OTP", 400));
//   }

//   // Mark email as verified
//   await User.markEmailVerified(email);

//   await logActivity(user.user_id, "EMAIL_VERIFIED", "user", user.user_id);

//   res.json({
//     message: "Email verified successfully",
//     user_id: user.user_id,
//     email: user.email,
//   });
// });

// // ✅ RESEND OTP
// exports.resendOTP = catchAsync(async (req, res, next) => {
//   const { email } = req.body;

//   const user = await User.findByEmail(email);
//   if (!user) {
//     return next(new AppError("User not found", 404));
//   }

//   if (user.is_email_verified) {
//     return next(new AppError("Email already verified", 400));
//   }

//   // Generate and send OTP
//   const otp = generateOTP();
//   const otpExpiry = new Date(Date.now() + process.env.OTP_EXPIRY * 60000);

//   await User.saveOTP(email, otp, otpExpiry);
//   const emailSent = await sendOTPEmail(email, otp);

//   if (!emailSent) {
//     return next(new AppError("Failed to send OTP email", 500));
//   }

//   res.json({
//     message: "OTP resent successfully",
//     email,
//   });
// });

// // ✅ LOGIN
// exports.login = catchAsync(async (req, res, next) => {
//   const { email, password } = req.body;

//   // Find user
//   const user = await User.findByEmail(email);
//   if (!user) {
//     return next(new AppError("Invalid email or password", 401));
//   }

//   if (!user.is_active) {
//     return next(new AppError("Your account has been disabled", 403));
//   }

//   // Check password
//   const isPasswordValid = await bcrypt.compare(password, user.password_hash);
//   if (!isPasswordValid) {
//     return next(new AppError("Invalid email or password", 401));
//   }

//   // Update last login
//   await User.updateLastLogin(user.user_id);
//   await logActivity(user.user_id, "LOGIN", "user", user.user_id);

//   const token = generateToken(user);

//   res.json({
//     message: "Login successful",
//     token,
//     user: {
//       user_id: user.user_id,
//       fname: user.fname,
//       lname: user.lname,
//       email: user.email,
//       role: user.role,
//       is_email_verified: user.is_email_verified,
//     },
//   });
// });

// // ✅ LOGOUT (Blacklist Token)
// exports.logout = catchAsync(async (req, res, next) => {
//   const token = req.token; // From authenticate middleware
//   const user_id = req.user.user_id;

//   // Add token to blacklist
//   const expires_at = getTokenExpiry();
//   await TokenBlacklist.add(token, user_id, expires_at);

//   await logActivity(user_id, "LOGOUT", "user", user_id);

//   res.json({
//     message: "Logged out successfully",
//   });
// });

// // ✅ FORGOT PASSWORD - Step 1: Send OTP
// exports.forgotPassword = catchAsync(async (req, res, next) => {
//   const { email } = req.body;

//   const user = await User.findByEmail(email);
//   if (!user) {
//     return next(new AppError("User not found", 404));
//   }

//   // Generate and send OTP
//   const otp = generateOTP();
//   const otpExpiry = new Date(Date.now() + process.env.OTP_EXPIRY * 60000);

//   await User.saveOTP(email, otp, otpExpiry);

//   // Send OTP email for password reset
//   const nodemailer = require("nodemailer");
//   const transporter = nodemailer.createTransport({
//     host: process.env.SMTP_HOST,
//     port: process.env.SMTP_PORT,
//     secure: false,
//     auth: {
//       user: process.env.SMTP_USER,
//       pass: process.env.SMTP_PASS,
//     },
//   });

//   const emailContent = `
//     <h2>Password Reset Request</h2>
//     <p>You requested to reset your password. Your OTP is:</p>
//     <h1 style="color: #007bff; font-size: 32px; letter-spacing: 5px;">${otp}</h1>
//     <p>This OTP will expire in ${process.env.OTP_EXPIRY} minutes.</p>
//     <p>If you didn't request this, please ignore this email.</p>
//   `;

//   await transporter.sendMail({
//     from: process.env.SMTP_FROM,
//     to: email,
//     subject: "Password Reset OTP",
//     html: emailContent,
//   });

//   res.json({
//     message: "OTP sent to your email for password reset",
//     email,
//   });
// });

// // ✅ FORGOT PASSWORD - Step 2: Verify OTP
// exports.verifyResetOTP = catchAsync(async (req, res, next) => {
//   const { email, otp } = req.body;

//   // Verify OTP
//   const user = await User.verifyOTP(email, otp);
//   if (!user) {
//     return next(new AppError("Invalid or expired OTP", 400));
//   }

//   // Generate temporary token for password reset
//   const resetToken = jwt.sign(
//     { user_id: user.user_id, email: user.email, purpose: "password_reset" },
//     process.env.JWT_SECRET,
//     { expiresIn: "15m" } // Short expiry for security
//   );

//   res.json({
//     message: "OTP verified successfully. You can now reset your password",
//     resetToken,
//   });
// });

// // ✅ FORGOT PASSWORD - Step 3: Reset Password
// exports.resetPassword = catchAsync(async (req, res, next) => {
//   const { resetToken, newPassword, confirmPassword } = req.body;

//   // Check password match
//   if (newPassword !== confirmPassword) {
//     return next(new AppError("Passwords do not match", 400));
//   }

//   // Verify reset token
//   let decoded;
//   try {
//     decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
//     if (decoded.purpose !== "password_reset") {
//       return next(new AppError("Invalid reset token", 400));
//     }
//   } catch (error) {
//     return next(new AppError("Invalid or expired reset token", 400));
//   }

//   // Hash new password
//   const hashedPassword = await bcrypt.hash(newPassword, 10);

//   // Update password
//   await pool.query(
//     "UPDATE users SET password_hash = $1, otp_code = NULL, otp_expires_at = NULL WHERE user_id = $2",
//     [hashedPassword, decoded.user_id]
//   );

//   await logActivity(decoded.user_id, "PASSWORD_RESET", "user", decoded.user_id);

//   res.json({
//     message:
//       "Password reset successfully. You can now login with your new password",
//   });
// });

// // ✅ GET CURRENT USER
// exports.getMe = catchAsync(async (req, res, next) => {
//   const user = await User.findById(req.user.user_id);

//   if (!user) {
//     return next(new AppError("User not found", 404));
//   }

//   res.json(user);
// });

// // ✅ GET USER PROFILE
// exports.getProfile = catchAsync(async (req, res, next) => {
//   const { user_id } = req.params;
//   const user = await User.findById(user_id);

//   if (!user) {
//     return next(new AppError("User not found", 404));
//   }

//   res.json(user);
// });

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/database"); // ✅ ADD THIS LINE - Important!
const User = require("../models/User");
const TokenBlacklist = require("../models/TokenBlacklist");
const { AppError, catchAsync } = require("../utils/errorHandler");
const { generateOTP, sendOTPEmail } = require("../utils/email");
const { logActivity } = require("../utils/activityLogger");

const generateToken = (user) => {
  return jwt.sign(
    { user_id: user.user_id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

const getTokenExpiry = () => {
  const expireTime = process.env.JWT_EXPIRE || "24h";
  const hours = parseInt(expireTime.replace("h", ""));
  return new Date(Date.now() + hours * 60 * 60 * 1000);
};

// ✅ REGISTER with Confirm Password
exports.register = catchAsync(async (req, res, next) => {
  const { fname, lname, email, password, confirmPassword, role } = req.body;

  // Check password match
  if (password !== confirmPassword) {
    return next(new AppError("Passwords do not match", 400));
  }

  // Check if user exists
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    return next(new AppError("Email already registered", 400));
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const user = await User.create(
    fname,
    lname,
    email,
    hashedPassword,
    role || "student"
  );

  // Generate and send OTP
  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + process.env.OTP_EXPIRY * 60000);

  await User.saveOTP(email, otp, otpExpiry);
  const emailSent = await sendOTPEmail(email, otp);

  if (!emailSent) {
    return next(new AppError("Failed to send OTP email", 500));
  }

  await logActivity(user.user_id, "USER_REGISTERED", "user", user.user_id);

  res.status(201).json({
    message: "User registered successfully. OTP sent to email",
    user_id: user.user_id,
    email: user.email,
    note: "Please verify your email using the OTP sent to your email address",
  });
});

// ✅ VERIFY OTP
exports.verifyOTP = catchAsync(async (req, res, next) => {
  const { email, otp } = req.body;

  // Verify OTP
  const user = await User.verifyOTP(email, otp);
  if (!user) {
    return next(new AppError("Invalid or expired OTP", 400));
  }

  // Mark email as verified
  await User.markEmailVerified(email);

  await logActivity(user.user_id, "EMAIL_VERIFIED", "user", user.user_id);

  res.json({
    message: "Email verified successfully",
    user_id: user.user_id,
    email: user.email,
  });
});

// ✅ RESEND OTP
exports.resendOTP = catchAsync(async (req, res, next) => {
  const { email } = req.body;

  const user = await User.findByEmail(email);
  if (!user) {
    return next(new AppError("User not found", 404));
  }

  if (user.is_email_verified) {
    return next(new AppError("Email already verified", 400));
  }

  // Generate and send OTP
  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + process.env.OTP_EXPIRY * 60000);

  await User.saveOTP(email, otp, otpExpiry);
  const emailSent = await sendOTPEmail(email, otp);

  if (!emailSent) {
    return next(new AppError("Failed to send OTP email", 500));
  }

  res.json({
    message: "OTP resent successfully",
    email,
  });
});

// ✅ LOGIN
exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  // Find user
  const user = await User.findByEmail(email);
  if (!user) {
    return next(new AppError("Invalid email or password", 401));
  }

  if (!user.is_active) {
    return next(new AppError("Your account has been disabled", 403));
  }

  // Check password
  const isPasswordValid = await bcrypt.compare(password, user.password_hash);
  if (!isPasswordValid) {
    return next(new AppError("Invalid email or password", 401));
  }

  // Update last login
  await User.updateLastLogin(user.user_id);
  await logActivity(user.user_id, "LOGIN", "user", user.user_id);

  const token = generateToken(user);

  res.json({
    message: "Login successful",
    token,
    user: {
      user_id: user.user_id,
      fname: user.fname,
      lname: user.lname,
      email: user.email,
      role: user.role,
      is_email_verified: user.is_email_verified,
    },
  });
});

// ✅ LOGOUT (Blacklist Token)
exports.logout = catchAsync(async (req, res, next) => {
  const token = req.token; // From authenticate middleware
  const user_id = req.user.user_id;

  // Add token to blacklist
  const expires_at = getTokenExpiry();
  await TokenBlacklist.add(token, user_id, expires_at);

  await logActivity(user_id, "LOGOUT", "user", user_id);

  res.json({
    message: "Logged out successfully",
  });
});

// ✅ FORGOT PASSWORD - Step 1: Send OTP
exports.forgotPassword = catchAsync(async (req, res, next) => {
  const { email } = req.body;

  const user = await User.findByEmail(email);
  if (!user) {
    return next(new AppError("User not found", 404));
  }

  // Generate and send OTP
  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + process.env.OTP_EXPIRY * 60000);

  await User.saveOTP(email, otp, otpExpiry);

  // Send OTP email for password reset
  const nodemailer = require("nodemailer");
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const emailContent = `
    <h2>Password Reset Request</h2>
    <p>You requested to reset your password. Your OTP is:</p>
    <h1 style="color: #007bff; font-size: 32px; letter-spacing: 5px;">${otp}</h1>
    <p>This OTP will expire in ${process.env.OTP_EXPIRY} minutes.</p>
    <p>If you didn't request this, please ignore this email.</p>
  `;

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: "Password Reset OTP",
    html: emailContent,
  });

  res.json({
    message: "OTP sent to your email for password reset",
    email,
  });
});

// ✅ FORGOT PASSWORD - Step 2: Verify OTP
exports.verifyResetOTP = catchAsync(async (req, res, next) => {
  const { email, otp } = req.body;

  // Verify OTP
  const user = await User.verifyOTP(email, otp);
  if (!user) {
    return next(new AppError("Invalid or expired OTP", 400));
  }

  // Generate temporary token for password reset
  const resetToken = jwt.sign(
    { user_id: user.user_id, email: user.email, purpose: "password_reset" },
    process.env.JWT_SECRET,
    { expiresIn: "15m" } // Short expiry for security
  );

  res.json({
    message: "OTP verified successfully. You can now reset your password",
    resetToken,
  });
});

// ✅ FORGOT PASSWORD - Step 3: Reset Password (FIXED VERSION)
exports.resetPassword = catchAsync(async (req, res, next) => {
  const { resetToken, newPassword, confirmPassword } = req.body;

  // Check password match
  if (newPassword !== confirmPassword) {
    return next(new AppError("Passwords do not match", 400));
  }

  // Verify reset token
  let decoded;
  try {
    decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
    if (decoded.purpose !== "password_reset") {
      return next(new AppError("Invalid reset token", 400));
    }
  } catch (error) {
    return next(new AppError("Invalid or expired reset token", 400));
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // ✅ FIXED: Update password using pool directly
  try {
    const result = await pool.query(
      "UPDATE users SET password_hash = $1, otp_code = NULL, otp_expires_at = NULL WHERE user_id = $2 RETURNING user_id, email",
      [hashedPassword, decoded.user_id]
    );

    if (result.rows.length === 0) {
      return next(new AppError("User not found", 404));
    }

    await logActivity(
      decoded.user_id,
      "PASSWORD_RESET",
      "user",
      decoded.user_id
    );

    res.json({
      message:
        "Password reset successfully. You can now login with your new password",
    });
  } catch (error) {
    console.error("Password reset error:", error);
    return next(
      new AppError("Failed to reset password. Please try again", 500)
    );
  }
});

// ✅ GET CURRENT USER
exports.getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.user_id);

  if (!user) {
    return next(new AppError("User not found", 404));
  }

  res.json(user);
});

// ✅ GET USER PROFILE
exports.getProfile = catchAsync(async (req, res, next) => {
  const { user_id } = req.params;
  const user = await User.findById(user_id);

  if (!user) {
    return next(new AppError("User not found", 404));
  }

  res.json(user);
});