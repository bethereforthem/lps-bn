const HelpRequest = require("../models/HelpRequest");
const HelpResponse = require("../models/HelpResponse");
const Notification = require("../models/Notification");
const Course = require("../models/Course");
const { AppError, catchAsync } = require("../utils/errorHandler");
const { logActivity } = require("../utils/activityLogger");

exports.createHelpRequest = catchAsync(async (req, res, next) => {
  const { course_id, title, description, priority } = req.body;
  const student_id = req.user.user_id;

  const request = await HelpRequest.create(
    student_id,
    course_id,
    title,
    description,
    priority || "medium"
  );
  await logActivity(
    student_id,
    "CREATE_HELP_REQUEST",
    "help_request",
    request.request_id
  );

  // Notify course lecturer
  if (course_id) {
    const course = await Course.findById(course_id);
    if (course) {
      await Notification.create(
        course.lecturer_id,
        "HELP_REQUEST",
        "New Help Request",
        `${req.user.fname} ${req.user.lname} needs help in ${course.title}`,
        request.request_id,
        "help_request"
      );
    }
  }

  res.status(201).json({
    message: "Help request created successfully",
    request,
  });
});

exports.getAllHelpRequests = catchAsync(async (req, res, next) => {
  const { status, course_id } = req.query;

  const requests = await HelpRequest.getAll(status, course_id);

  res.json({
    total: requests.length,
    requests,
  });
});

exports.getMyHelpRequests = catchAsync(async (req, res, next) => {
  const student_id = req.user.user_id;

  const requests = await HelpRequest.getStudentRequests(student_id);

  res.json({
    total: requests.length,
    requests,
  });
});

exports.getHelpRequestById = catchAsync(async (req, res, next) => {
  const { request_id } = req.params;

  const request = await HelpRequest.findById(request_id);
  if (!request) {
    return next(new AppError("Help request not found", 404));
  }

  const responses = await HelpResponse.getRequestResponses(request_id);

  res.json({
    request,
    responses,
  });
});

exports.respondToHelp = catchAsync(async (req, res, next) => {
  const { request_id } = req.params;
  const { response_text, is_solution } = req.body;
  const responder_id = req.user.user_id;

  const request = await HelpRequest.findById(request_id);
  if (!request) {
    return next(new AppError("Help request not found", 404));
  }

  const response = await HelpResponse.create(
    request_id,
    responder_id,
    response_text,
    is_solution || false
  );

  // Notify student about response
  await Notification.create(
    request.student_id,
    "HELP_RESPONSE",
    "Response to Your Help Request",
    `${req.user.fname} ${req.user.lname} responded to your help request`,
    request_id,
    "help_request"
  );

  // Update status to in_progress if it was open
  if (request.status === "open") {
    await HelpRequest.updateStatus(request_id, "in_progress");
  }

  res.status(201).json({
    message: "Response added successfully",
    response,
  });
});

exports.updateHelpStatus = catchAsync(async (req, res, next) => {
  const { request_id } = req.params;
  const { status } = req.body;

  const request = await HelpRequest.updateStatus(request_id, status);

  res.json({
    message: "Status updated successfully",
    request,
  });
});

exports.markAsSolution = catchAsync(async (req, res, next) => {
  const { response_id } = req.params;

  const response = await HelpResponse.markAsSolution(response_id);

  res.json({
    message: "Marked as solution",
    response,
  });
});
