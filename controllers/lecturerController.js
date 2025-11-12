const pool = require("../config/database");
const Course = require("../models/Course");
const Material = require("../models/Material");
const Assignment = require("../models/Assignment");
const Enrollment = require("../models/Enrollment");
const Discussion = require("../models/Discussion");
const Comment = require("../models/Comment");
const Submission = require("../models/Submission");
const { AppError, catchAsync } = require("../utils/errorHandler");
const { logActivity } = require("../utils/activityLogger");

exports.getMyCoursesWithStats = catchAsync(async (req, res, next) => {
  const lecturer_id = req.user.user_id;

  const courses = await Course.getByLecturer(lecturer_id);

  const coursesWithStats = await Promise.all(
    courses.map(async (course) => {
      const enrollmentCount = await Enrollment.getEnrollmentCount(
        course.course_id
      );
      const materials = await pool.query(
        "SELECT COUNT(*) as count FROM course_materials WHERE course_id = $1",
        [course.course_id]
      );
      const assignments = await pool.query(
        "SELECT COUNT(*) as count FROM assignments WHERE course_id = $1",
        [course.course_id]
      );

      return {
        ...course,
        enrollmentCount,
        materialCount: parseInt(materials.rows[0].count),
        assignmentCount: parseInt(assignments.rows[0].count),
      };
    })
  );

  res.json({
    total: coursesWithStats.length,
    courses: coursesWithStats,
  });
});

exports.uploadMaterial = catchAsync(async (req, res, next) => {
  const { course_id, title, file_url, file_type } = req.body;
  const lecturer_id = req.user.user_id;

  const course = await Course.findById(course_id);
  if (!course) {
    return next(new AppError("Course not found", 404));
  }

  if (course.lecturer_id !== lecturer_id) {
    return next(new AppError("Unauthorized", 403));
  }

  const material = await Material.create(course_id, title, file_url, file_type);
  await logActivity(
    lecturer_id,
    "UPLOAD_MATERIAL",
    "material",
    material.material_id
  );

  res.status(201).json({
    message: "Material uploaded successfully",
    material,
  });
});

exports.getCourseMaterials = catchAsync(async (req, res, next) => {
  const { course_id } = req.params;

  const materials = await Material.getCourseMaterials(course_id);

  res.json({
    total: materials.length,
    materials,
  });
});

exports.getCourseDiscussions = catchAsync(async (req, res, next) => {
  const { course_id } = req.params;
  const lecturer_id = req.user.user_id;

  const course = await Course.findById(course_id);
  if (!course) {
    return next(new AppError("Course not found", 404));
  }

  if (course.lecturer_id !== lecturer_id) {
    return next(new AppError("Unauthorized", 403));
  }

  const discussions = await Discussion.getCourseDiscussions(course_id);

  const discussionsWithComments = await Promise.all(
    discussions.map(async (discussion) => {
      const comments = await Comment.getDiscussionComments(
        discussion.discussion_id
      );
      return {
        ...discussion,
        commentCount: comments.length,
        comments,
      };
    })
  );

  res.json({
    total: discussionsWithComments.length,
    discussions: discussionsWithComments,
  });
});

exports.replyToDiscussion = catchAsync(async (req, res, next) => {
  const { discussion_id } = req.params;
  const { content } = req.body;
  const lecturer_id = req.user.user_id;

  const discussion = await Discussion.findById(discussion_id);
  if (!discussion) {
    return next(new AppError("Discussion not found", 404));
  }

  const comment = await Comment.create(discussion_id, lecturer_id, content);

  res.status(201).json({
    message: "Reply added successfully",
    comment,
  });
});

exports.trackStudentProgress = catchAsync(async (req, res, next) => {
  const { course_id } = req.params;
  const lecturer_id = req.user.user_id;

  const course = await Course.findById(course_id);
  if (!course) {
    return next(new AppError("Course not found", 404));
  }

  if (course.lecturer_id !== lecturer_id) {
    return next(new AppError("Unauthorized", 403));
  }

  const students = await Enrollment.getCourseStudents(course_id);

  const progressData = await Promise.all(
    students.map(async (student) => {
      const assignments = await pool.query(
        "SELECT COUNT(*) as total FROM assignments WHERE course_id = $1",
        [course_id]
      );
      const submissions = await pool.query(
        "SELECT COUNT(*) as total, AVG(grade) as avg_grade FROM submissions WHERE student_id = $1 AND assignment_id IN (SELECT assignment_id FROM assignments WHERE course_id = $2)",
        [student.user_id, course_id]
      );

      return {
        student_id: student.user_id,
        name: `${student.fname} ${student.lname}`,
        email: student.email,
        totalAssignments: parseInt(assignments.rows[0].total),
        submittedAssignments: parseInt(submissions.rows[0].total),
        averageGrade: submissions.rows[0].avg_grade
          ? parseFloat(submissions.rows[0].avg_grade)
          : 0,
        completionPercentage:
          parseInt(assignments.rows[0].total) > 0
            ? Math.round(
                (parseInt(submissions.rows[0].total) /
                  parseInt(assignments.rows[0].total)) *
                  100
              )
            : 0,
      };
    })
  );

  res.json({
    course_id,
    courseName: course.title,
    totalStudents: students.length,
    studentProgress: progressData,
  });
});
