const pool = require("../config/database");
const { AppError, catchAsync } = require("../utils/errorHandler");
const { logActivity } = require("../utils/activityLogger");
const User = require("../models/User");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Material = require("../models/Material");
const Discussion = require("../models/Discussion");
const Comment = require("../models/Comment");
const Feedback = require("../models/Feedback");

exports.createProfile = catchAsync(async (req, res, next) => {
  const student_id = req.user.user_id;
  const user = await User.findById(student_id);

  if (!user) {
    return next(new AppError("User not found", 404));
  }

  res.json({
    message: "Profile retrieved",
    profile: user,
  });
});

exports.browseCourses = catchAsync(async (req, res, next) => {
  const { category, search } = req.query;

  let query =
    "SELECT c.*, u.fname, u.lname FROM courses c JOIN users u ON c.lecturer_id = u.user_id WHERE 1=1";
  const params = [];

  if (category) {
    query += " AND c.category = $1";
    params.push(category);
  }

  if (search) {
    query += ` AND (c.title ILIKE $${
      params.length + 1
    } OR c.description ILIKE $${params.length + 1})`;
    params.push(`%${search}%`);
  }

  query += " ORDER BY c.created_at DESC";
  const result = await pool.query(query, params);

  res.json({
    total: result.rows.length,
    courses: result.rows,
  });
});

exports.getCourseMaterials = catchAsync(async (req, res, next) => {
  const { course_id } = req.params;
  const student_id = req.user.user_id;

  // Check if student is enrolled
  const enrollment = await Enrollment.findByStudentAndCourse(
    student_id,
    course_id
  );
  if (!enrollment) {
    return next(new AppError("You are not enrolled in this course", 403));
  }

  const materials = await Material.getCourseMaterials(course_id);

  res.json({
    total: materials.length,
    materials,
  });
});

exports.askQuestion = catchAsync(async (req, res, next) => {
  const { course_id, title, content } = req.body;
  const student_id = req.user.user_id;

  const enrollment = await Enrollment.findByStudentAndCourse(
    student_id,
    course_id
  );
  if (!enrollment) {
    return next(new AppError("You are not enrolled in this course", 403));
  }

  const discussion = await Discussion.create(
    course_id,
    student_id,
    title,
    content
  );
  await logActivity(
    student_id,
    "CREATE_DISCUSSION",
    "discussion",
    discussion.discussion_id
  );

  res.status(201).json({
    message: "Question posted successfully",
    discussion,
  });
});

exports.replyToDiscussion = catchAsync(async (req, res, next) => {
  const { discussion_id } = req.params;
  const { content } = req.body;
  const student_id = req.user.user_id;

  const discussion = await Discussion.findById(discussion_id);
  if (!discussion) {
    return next(new AppError("Discussion not found", 404));
  }

  const comment = await Comment.create(discussion_id, student_id, content);

  res.status(201).json({
    message: "Comment added successfully",
    comment,
  });
});

exports.getCourseDiscussions = catchAsync(async (req, res, next) => {
  const { course_id } = req.params;

  const discussions = await Discussion.getCourseDiscussions(course_id);

  const discussionsWithComments = await Promise.all(
    discussions.map(async (discussion) => {
      const comments = await Comment.getDiscussionComments(
        discussion.discussion_id
      );
      return {
        ...discussion,
        commentCount: comments.length,
      };
    })
  );

  res.json({
    total: discussionsWithComments.length,
    discussions: discussionsWithComments,
  });
});

exports.submitFeedback = catchAsync(async (req, res, next) => {
  const { course_id, rating, comment } = req.body;
  const student_id = req.user.user_id;

  if (rating < 1 || rating > 5) {
    return next(new AppError("Rating must be between 1 and 5", 400));
  }

  const feedback = await Feedback.create(
    course_id,
    student_id,
    rating,
    comment
  );
  await logActivity(
    student_id,
    "SUBMIT_FEEDBACK",
    "feedback",
    feedback.feedback_id
  );

  res.status(201).json({
    message: "Feedback submitted successfully",
    feedback,
  });
});

exports.getCourseFeedback = catchAsync(async (req, res, next) => {
  const { course_id } = req.params;

  const feedbacks = await Feedback.getCourseFeedback(course_id);
  const ratingStats = await Feedback.getAverageRating(course_id);

  res.json({
    total: feedbacks.length,
    averageRating: ratingStats.avg_rating
      ? parseFloat(ratingStats.avg_rating).toFixed(2)
      : 0,
    totalRatings: parseInt(ratingStats.total_feedback),
    feedbacks,
  });
});
