const Submission = require("../models/Submission");
const Assignment = require("../models/Assignment");
const { AppError, catchAsync } = require("../utils/errorHandler");

exports.submitAssignment = catchAsync(async (req, res, next) => {
  const { assignment_id, file_url } = req.validatedData;
  const student_id = req.user.user_id;

  const assignment = await Assignment.findById(assignment_id);
  if (!assignment) {
    return next(new AppError("Assignment not found", 404));
  }

  const submission = await Submission.create(
    assignment_id,
    student_id,
    file_url
  );

  res.status(201).json({
    message: "Assignment submitted successfully",
    submission,
  });
});

exports.getAssignmentSubmissions = catchAsync(async (req, res, next) => {
  const { assignment_id } = req.params;

  const assignment = await Assignment.findById(assignment_id);
  if (!assignment) {
    return next(new AppError("Assignment not found", 404));
  }

  const submissions = await Submission.getAssignmentSubmissions(assignment_id);

  res.json({
    total: submissions.length,
    submissions,
  });
});

exports.getMySubmissions = catchAsync(async (req, res, next) => {
  const student_id = req.user.user_id;
  const submissions = await Submission.getStudentSubmissions(student_id);

  res.json({
    total: submissions.length,
    submissions,
  });
});

exports.gradeSubmission = catchAsync(async (req, res, next) => {
  const { submission_id } = req.params;
  const { grade, feedback } = req.validatedData;

  const submission = await Submission.findById(submission_id);
  if (!submission) {
    return next(new AppError("Submission not found", 404));
  }

  const gradedSubmission = await Submission.gradeSubmission(
    submission_id,
    grade,
    feedback
  );

  res.json({
    message: "Submission graded successfully",
    submission: gradedSubmission,
  });
});
