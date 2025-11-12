const Assignment = require("../models/Assignment");
const Course = require("../models/Course");
const { AppError, catchAsync } = require("../utils/errorHandler");

exports.createAssignment = catchAsync(async (req, res, next) => {
  const { course_id, title, description, due_date } = req.validatedData;

  const course = await Course.findById(course_id);
  if (!course) {
    return next(new AppError("Course not found", 404));
  }

  if (course.lecturer_id !== req.user.user_id && req.user.role !== "admin") {
    return next(
      new AppError("Unauthorized to create assignment for this course", 403)
    );
  }

  const assignment = await Assignment.create(
    course_id,
    title,
    description,
    due_date
  );

  res.status(201).json({
    message: "Assignment created successfully",
    assignment,
  });
});

exports.getCourseAssignments = catchAsync(async (req, res, next) => {
  const { course_id } = req.params;

  const course = await Course.findById(course_id);
  if (!course) {
    return next(new AppError("Course not found", 404));
  }

  const assignments = await Assignment.getCourseAssignments(course_id);

  res.json({
    total: assignments.length,
    assignments,
  });
});

exports.getAssignmentById = catchAsync(async (req, res, next) => {
  const { assignment_id } = req.params;

  const assignment = await Assignment.findById(assignment_id);
  if (!assignment) {
    return next(new AppError("Assignment not found", 404));
  }

  res.json(assignment);
});

exports.updateAssignment = catchAsync(async (req, res, next) => {
  const { assignment_id } = req.params;
  const { title, description, due_date } = req.validatedData;

  const assignment = await Assignment.findById(assignment_id);
  if (!assignment) {
    return next(new AppError("Assignment not found", 404));
  }

  const course = await Course.findById(assignment.course_id);
  if (course.lecturer_id !== req.user.user_id && req.user.role !== "admin") {
    return next(new AppError("Unauthorized to update this assignment", 403));
  }

  const updatedAssignment = await Assignment.update(
    assignment_id,
    title,
    description,
    due_date
  );

  res.json({
    message: "Assignment updated successfully",
    assignment: updatedAssignment,
  });
});

exports.deleteAssignment = catchAsync(async (req, res, next) => {
  const { assignment_id } = req.params;

  const assignment = await Assignment.findById(assignment_id);
  if (!assignment) {
    return next(new AppError("Assignment not found", 404));
  }

  const course = await Course.findById(assignment.course_id);
  if (course.lecturer_id !== req.user.user_id && req.user.role !== "admin") {
    return next(new AppError("Unauthorized to delete this assignment", 403));
  }

  await Assignment.delete(assignment_id);

  res.json({ message: "Assignment deleted successfully" });
});
