const StudentApplication = require("../models/StudentApplication");
const Notification = require("../models/Notification");
const { AppError, catchAsync } = require("../utils/errorHandler");
const { logActivity } = require("../utils/activityLogger");
const { sendEmail } = require("../utils/email");

exports.submitApplication = catchAsync(async (req, res, next) => {
  const applicationData = req.body;

  const application = await StudentApplication.create(applicationData);

  res.status(201).json({
    message: "Application submitted successfully",
    application,
  });
});

exports.getAllApplications = catchAsync(async (req, res, next) => {
  const { status } = req.query;

  const applications = await StudentApplication.getAll(status);

  res.json({
    total: applications.length,
    applications,
  });
});

exports.getApplicationById = catchAsync(async (req, res, next) => {
  const { application_id } = req.params;

  const application = await StudentApplication.findById(application_id);
  if (!application) {
    return next(new AppError("Application not found", 404));
  }

  const documents = await StudentApplication.getDocuments(application_id);

  res.json({
    application,
    documents,
  });
});

exports.reviewApplication = catchAsync(async (req, res, next) => {
  const { application_id } = req.params;
  const { status, review_notes } = req.body;
  const reviewed_by = req.user.user_id;

  const application = await StudentApplication.updateStatus(
    application_id,
    status,
    reviewed_by,
    review_notes
  );

  await logActivity(
    reviewed_by,
    "REVIEW_APPLICATION",
    "application",
    application_id
  );

  res.json({
    message: "Application reviewed successfully",
    application,
  });
});

exports.sendAcceptanceEmail = catchAsync(async (req, res, next) => {
  const { application_id } = req.params;
  const { custom_message } = req.body;

  const application = await StudentApplication.findById(application_id);
  if (!application) {
    return next(new AppError("Application not found", 404));
  }

  const emailContent =
    custom_message ||
    `
    <h2>Congratulations ${application.fname}!</h2>
    <p>We are pleased to inform you that your application has been accepted.</p>
    <p>Welcome to our Learning Portal System!</p>
    <p>You can now register using your email: ${application.email}</p>
    <p>Best regards,<br>Admissions Team</p>
  `;

  // Send email using email utility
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

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: application.email,
    subject: "Application Accepted - Welcome!",
    html: emailContent,
  });

  res.json({ message: "Acceptance email sent successfully" });
});

exports.sendRejectionEmail = catchAsync(async (req, res, next) => {
  const { application_id } = req.params;
  const { custom_message } = req.body;

  const application = await StudentApplication.findById(application_id);
  if (!application) {
    return next(new AppError("Application not found", 404));
  }

  const emailContent =
    custom_message ||
    `
    <h2>Application Status Update</h2>
    <p>Dear ${application.fname},</p>
    <p>Thank you for your interest in our Learning Portal System.</p>
    <p>After careful consideration, we regret to inform you that we are unable to accept your application at this time.</p>
    <p>We wish you the best in your future endeavors.</p>
    <p>Best regards,<br>Admissions Team</p>
  `;

  const nodemailer = require("nodemailer");
  const transporter = nodemailer.createTransporter({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: application.email,
    subject: "Application Status Update",
    html: emailContent,
  });

  res.json({ message: "Rejection email sent successfully" });
});

exports.addDocument = catchAsync(async (req, res, next) => {
  const { application_id } = req.params;
  const { document_type, document_url } = req.body;

  const document = await StudentApplication.addDocument(
    application_id,
    document_type,
    document_url
  );

  res.status(201).json({
    message: "Document added successfully",
    document,
  });
});
