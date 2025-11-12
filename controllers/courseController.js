const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const { AppError, catchAsync } = require("../utils/errorHandler");

exports.createCourse = catchAsync(async (req, res, next) => {
  const { title, description, category } = req.validatedData;
  const lecturer_id = req.user.user_id;

  const course = await Course.create(title, description, category, lecturer_id);

  res.status(201).json({
    message: "Course created successfully",
    course,
  });
});

exports.getAllCourses = catchAsync(async (req, res, next) => {
  const { category } = req.query;
  const courses = await Course.getAll(category);

  res.json({
    total: courses.length,
    courses,
  });
});

exports.getCourseById = catchAsync(async (req, res, next) => {
  const { course_id } = req.params;
  const course = await Course.findById(course_id);

  if (!course) {
    return next(new AppError("Course not found", 404));
  }

  const enrollmentCount = await Enrollment.getEnrollmentCount(course_id);

  res.json({
    ...course,
    enrollmentCount,
  });
});

exports.getCategories = catchAsync(async (req, res, next) => {
  const categories = await Course.getCategories();
  res.json({ categories });
});

exports.getLecturerCourses = catchAsync(async (req, res, next) => {
  const lecturer_id = req.user.user_id;
  const courses = await Course.getByLecturer(lecturer_id);

  res.json({
    total: courses.length,
    courses,
  });
});

exports.updateCourse = catchAsync(async (req, res, next) => {
  const { course_id } = req.params;
  const { title, description, category } = req.validatedData;

  const course = await Course.findById(course_id);
  if (!course) {
    return next(new AppError("Course not found", 404));
  }

  if (course.lecturer_id !== req.user.user_id && req.user.role !== "admin") {
    return next(new AppError("Unauthorized to update this course", 403));
  }

  const updatedCourse = await Course.update(
    course_id,
    title,
    description,
    category
  );

  res.json({
    message: "Course updated successfully",
    course: updatedCourse,
  });
});

exports.deleteCourse = catchAsync(async (req, res, next) => {
  const { course_id } = req.params;

  const course = await Course.findById(course_id);
  if (!course) {
    return next(new AppError("Course not found", 404));
  }

  if (course.lecturer_id !== req.user.user_id && req.user.role !== "admin") {
    return next(new AppError("Unauthorized to delete this course", 403));
  }

  await Course.delete(course_id);

  res.json({ message: "Course deleted successfully" });
});
