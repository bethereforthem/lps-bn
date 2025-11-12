const SocialPost = require("../models/SocialPost");
const PostReaction = require("../models/PostReaction");
const PostComment = require("../models/PostComment");
const Notification = require("../models/Notification");
const { AppError, catchAsync } = require("../utils/errorHandler");
const { logActivity } = require("../utils/activityLogger");

// ✅ CREATE POST
exports.createPost = catchAsync(async (req, res, next) => {
  const { course_id, title, content, image_url, post_type } = req.body;
  const user_id = req.user.user_id;

  const post = await SocialPost.create(
    user_id,
    course_id,
    title,
    content,
    image_url,
    post_type
  );

  await logActivity(user_id, "CREATE_POST", "social_post", post.post_id);

  res.status(201).json({
    message: "Post created successfully",
    post,
  });
});

// ✅ GET ALL POSTS
exports.getAllPosts = catchAsync(async (req, res, next) => {
  const { course_id, limit = 50, offset = 0 } = req.query;

  const posts = await SocialPost.getAll(course_id, limit, offset);

  res.json({
    total: posts.length,
    posts,
  });
});

// ✅ GET POST BY ID
exports.getPostById = catchAsync(async (req, res, next) => {
  const { post_id } = req.params;

  const post = await SocialPost.findById(post_id);
  if (!post) {
    return next(new AppError("Post not found", 404));
  }

  const comments = await PostComment.getPostComments(post_id);
  const reactions = await PostReaction.getPostReactions(post_id);

  res.json({
    post,
    comments,
    reactions,
  });
});

// ✅ GET USER'S POSTS
exports.getUserPosts = catchAsync(async (req, res, next) => {
  const user_id = req.user.user_id;
  const posts = await SocialPost.getUserPosts(user_id);

  res.json({
    total: posts.length,
    posts,
  });
});

// ✅ UPDATE POST
exports.updatePost = catchAsync(async (req, res, next) => {
  const { post_id } = req.params;
  const { title, content, image_url } = req.body;
  const user_id = req.user.user_id;

  const post = await SocialPost.findById(post_id);
  if (!post) {
    return next(new AppError("Post not found", 404));
  }

  if (post.user_id !== user_id) {
    return next(new AppError("Unauthorized to update this post", 403));
  }

  const updatedPost = await SocialPost.update(
    post_id,
    title,
    content,
    image_url
  );

  res.json({
    message: "Post updated successfully",
    post: updatedPost,
  });
});

// ✅ DELETE POST
exports.deletePost = catchAsync(async (req, res, next) => {
  const { post_id } = req.params;
  const user_id = req.user.user_id;

  const post = await SocialPost.findById(post_id);
  if (!post) {
    return next(new AppError("Post not found", 404));
  }

  if (post.user_id !== user_id && req.user.role !== "admin") {
    return next(new AppError("Unauthorized to delete this post", 403));
  }

  await SocialPost.delete(post_id);

  res.json({ message: "Post deleted successfully" });
});

// ✅ TOGGLE REACTION (LIKE/UNLIKE)
exports.toggleReaction = catchAsync(async (req, res, next) => {
  const { post_id } = req.params;
  const { reaction_type } = req.body;
  const user_id = req.user.user_id;

  const post = await SocialPost.findById(post_id);
  if (!post) {
    return next(new AppError("Post not found", 404));
  }

  const result = await PostReaction.toggle(
    post_id,
    user_id,
    reaction_type || "like"
  );

  // Notify post owner about reaction
  if (result.action === "added" && post.user_id !== user_id) {
    await Notification.create(
      post.user_id,
      "REACTION",
      "New Reaction on Your Post",
      `${req.user.fname} ${req.user.lname} reacted to your post`,
      post_id,
      "social_post"
    );
  }

  res.json({
    message: result.action === "added" ? "Reaction added" : "Reaction removed",
    action: result.action,
  });
});

// ✅ ADD COMMENT
exports.addComment = catchAsync(async (req, res, next) => {
  const { post_id } = req.params;
  const { content } = req.body;
  const user_id = req.user.user_id;

  const post = await SocialPost.findById(post_id);
  if (!post) {
    return next(new AppError("Post not found", 404));
  }

  const comment = await PostComment.create(post_id, user_id, content);

  // Notify post owner about comment
  if (post.user_id !== user_id) {
    await Notification.create(
      post.user_id,
      "COMMENT",
      "New Comment on Your Post",
      `${req.user.fname} ${req.user.lname} commented on your post`,
      post_id,
      "social_post"
    );
  }

  res.status(201).json({
    message: "Comment added successfully",
    comment,
  });
});

// ✅ DELETE COMMENT
exports.deleteComment = catchAsync(async (req, res, next) => {
  const { comment_id } = req.params;
  const user_id = req.user.user_id;

  const comments = await PostComment.getPostComments(req.params.post_id);
  const comment = comments.find((c) => c.comment_id === parseInt(comment_id));

  if (!comment) {
    return next(new AppError("Comment not found", 404));
  }

  if (comment.user_id !== user_id && req.user.role !== "admin") {
    return next(new AppError("Unauthorized to delete this comment", 403));
  }

  await PostComment.delete(comment_id);

  res.json({ message: "Comment deleted successfully" });
});
