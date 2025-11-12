const Quiz = require("../models/Quiz");
const Question = require("../models/Question");
const Course = require("../models/Course");
const { AppError, catchAsync } = require("../utils/errorHandler");

exports.createQuiz = catchAsync(async (req, res, next) => {
  const { course_id, title } = req.validatedData;

  const course = await Course.findById(course_id);
  if (!course) {
    return next(new AppError("Course not found", 404));
  }

  if (course.lecturer_id !== req.user.user_id && req.user.role !== "admin") {
    return next(
      new AppError("Unauthorized to create quiz for this course", 403)
    );
  }

  const quiz = await Quiz.create(course_id, title);

  res.status(201).json({
    message: "Quiz created successfully",
    quiz,
  });
});

exports.getCourseQuizzes = catchAsync(async (req, res, next) => {
  const { course_id } = req.params;

  const course = await Course.findById(course_id);
  if (!course) {
    return next(new AppError("Course not found", 404));
  }

  const quizzes = await Quiz.getCourseQuizzes(course_id);

  res.json({
    total: quizzes.length,
    quizzes,
  });
});

exports.getQuizById = catchAsync(async (req, res, next) => {
  const { quiz_id } = req.params;

  const quiz = await Quiz.findById(quiz_id);
  if (!quiz) {
    return next(new AppError("Quiz not found", 404));
  }

  const questions = await Question.getQuizQuestions(quiz_id);

  res.json({
    ...quiz,
    questions,
  });
});

exports.deleteQuiz = catchAsync(async (req, res, next) => {
  const { quiz_id } = req.params;

  const quiz = await Quiz.findById(quiz_id);
  if (!quiz) {
    return next(new AppError("Quiz not found", 404));
  }

  const course = await Course.findById(quiz.course_id);
  if (course.lecturer_id !== req.user.user_id && req.user.role !== "admin") {
    return next(new AppError("Unauthorized to delete this quiz", 403));
  }

  await Quiz.delete(quiz_id);

  res.json({ message: "Quiz deleted successfully" });
});

exports.addQuestion = catchAsync(async (req, res, next) => {
  const { quiz_id } = req.params;
  const { question_text, correct_answer, options } = req.validatedData;

  const quiz = await Quiz.findById(quiz_id);
  if (!quiz) {
    return next(new AppError("Quiz not found", 404));
  }

  const question = await Question.create(
    quiz_id,
    question_text,
    correct_answer,
    options
  );

  res.status(201).json({
    message: "Question added successfully",
    question,
  });
});

exports.getQuestion = catchAsync(async (req, res, next) => {
  const { question_id } = req.params;

  const question = await Question.findById(question_id);
  if (!question) {
    return next(new AppError("Question not found", 404));
  }

  res.json(question);
});

exports.updateQuestion = catchAsync(async (req, res, next) => {
  const { question_id } = req.params;
  const { question_text, correct_answer, options } = req.validatedData;

  const question = await Question.findById(question_id);
  if (!question) {
    return next(new AppError("Question not found", 404));
  }

  const updatedQuestion = await Question.update(
    question_id,
    question_text,
    correct_answer,
    options
  );

  res.json({
    message: "Question updated successfully",
    question: updatedQuestion,
  });
});

exports.deleteQuestion = catchAsync(async (req, res, next) => {
  const { question_id } = req.params;

  const question = await Question.findById(question_id);
  if (!question) {
    return next(new AppError("Question not found", 404));
  }

  await Question.delete(question_id);

  res.json({ message: "Question deleted successfully" });
});
