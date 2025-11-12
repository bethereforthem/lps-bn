// const Enrollment = require("../models/Enrollment");
// const Course = require("../models/Course");
// const { AppError, catchAsync } = require("../utils/errorHandler");

// exports.enrollCourse = catchAsync(async (req, res, next) => {
//   const { course_id } = req.validatedData;
//   const student_id = req.user.user_id;

//   // Check if course exists
//   const course = await Course.findById(course_id);
//   if (!course) {
//     return next(new AppError("Course not found", 404));
//   }

//   // Check if already enrolled
//   const existingEnrollment = await Enrollment.findByStudentAndCourse(
//     student_id,
//     course_id
//   );
//   if (existingEnrollment) {
//     return next(new AppError("Already enrolled in this course", 400));
//   }

//   const enrollment = await Enrollment.create(student_id, course_id);

//   res.status(201).json({
//     message: "Enrolled successfully",
//     enrollment,
//   });
// });

// exports.unenrollCourse = catchAsync(async (req, res, next) => {
//   const { course_id } = req.params;
//   const student_id = req.user.user_id;

//   const enrollment = await Enrollment.delete(student_id, course_id);

//   if (!enrollment) {
//     return next(new AppError("Enrollment not found", 404));
//   }

//   res.json({ message: "Unenrolled successfully" });
// });

// exports.getMyEnrollments = catchAsync(async (req, res, next) => {
//   const student_id = req.user.user_id;
//   const enrollments = await Enrollment.getStudentCourses(student_id);

//   res.json({
//     total: enrollments.length,
//     enrollments,
//   });
// });

// exports.getCourseEnrollments = catchAsync(async (req, res, next) => {
//   const { course_id } = req.params;

//   const course = await Course.findById(course_id);
//   if (!course) {
//     return next(new AppError("Course not found", 404));
//   }

//   const students = await Enrollment.getCourseStudents(course_id);

//   res.json({
//     total: students.length,
//     students,
//   });
// });

const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const Notification = require("../models/Notification");
const { AppError, catchAsync } = require("../utils/errorHandler");

exports.enrollCourse = catchAsync(async (req, res, next) => {
  const { course_id } = req.validatedData;
  const student_id = req.user.user_id;

  // Check if course exists
  const course = await Course.findById(course_id);
  if (!course) {
    return next(new AppError("Course not found", 404));
  }

  // Check if already enrolled
  const existingEnrollment = await Enrollment.findByStudentAndCourse(
    student_id,
    course_id
  );
  if (existingEnrollment) {
    return next(new AppError("Already enrolled in this course", 400));
  }

  const enrollment = await Enrollment.create(student_id, course_id);

  // ✨ NEW: Send notification to lecturer about new enrollment
  await Notification.create(
    course.lecturer_id,
    "NEW_ENROLLMENT",
    "New Student Enrolled",
    `${req.user.fname} ${req.user.lname} enrolled in ${course.title}`,
    course_id,
    "course"
  );

  res.status(201).json({
    message: "Enrolled successfully",
    enrollment,
  });
});

exports.unenrollCourse = catchAsync(async (req, res, next) => {
  const { course_id } = req.params;
  const student_id = req.user.user_id;

  const enrollment = await Enrollment.delete(student_id, course_id);

  if (!enrollment) {
    return next(new AppError("Enrollment not found", 404));
  }

  res.json({ message: "Unenrolled successfully" });
});

exports.getMyEnrollments = catchAsync(async (req, res, next) => {
  const student_id = req.user.user_id;
  const enrollments = await Enrollment.getStudentCourses(student_id);

  res.json({
    total: enrollments.length,
    enrollments,
  });
});

exports.getCourseEnrollments = catchAsync(async (req, res, next) => {
  const { course_id } = req.params;

  const course = await Course.findById(course_id);
  if (!course) {
    return next(new AppError("Course not found", 404));
  }

  const students = await Enrollment.getCourseStudents(course_id);

  res.json({
    total: students.length,
    students,
  });
});
