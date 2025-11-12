const CommunityGroup = require("../models/CommunityGroup");
const SocialPost = require("../models/SocialPost");
const { AppError, catchAsync } = require("../utils/errorHandler");
const { logActivity } = require("../utils/activityLogger");

exports.createGroup = catchAsync(async (req, res, next) => {
  const { course_id, name, description } = req.body;
  const created_by = req.user.user_id;

  const group = await CommunityGroup.create(
    course_id,
    name,
    description,
    created_by
  );
  await logActivity(
    created_by,
    "CREATE_GROUP",
    "community_group",
    group.group_id
  );

  // Auto-join creator
  await CommunityGroup.joinGroup(group.group_id, created_by);

  res.status(201).json({
    message: "Group created successfully",
    group,
  });
});

exports.getAllGroups = catchAsync(async (req, res, next) => {
  const groups = await CommunityGroup.getAll();

  res.json({
    total: groups.length,
    groups,
  });
});

exports.getGroupsByCourse = catchAsync(async (req, res, next) => {
  const { course_id } = req.params;

  const groups = await CommunityGroup.getByCourse(course_id);

  res.json({
    total: groups.length,
    groups,
  });
});

exports.getGroupById = catchAsync(async (req, res, next) => {
  const { group_id } = req.params;

  const group = await CommunityGroup.findById(group_id);
  if (!group) {
    return next(new AppError("Group not found", 404));
  }

  const members = await CommunityGroup.getGroupMembers(group_id);

  res.json({
    group,
    members,
  });
});

exports.joinGroup = catchAsync(async (req, res, next) => {
  const { group_id } = req.params;
  const user_id = req.user.user_id;

  const group = await CommunityGroup.findById(group_id);
  if (!group) {
    return next(new AppError("Group not found", 404));
  }

  const membership = await CommunityGroup.joinGroup(group_id, user_id);

  res.status(201).json({
    message: "Joined group successfully",
    membership,
  });
});

exports.leaveGroup = catchAsync(async (req, res, next) => {
  const { group_id } = req.params;
  const user_id = req.user.user_id;

  await CommunityGroup.leaveGroup(group_id, user_id);

  res.json({ message: "Left group successfully" });
});

exports.getMyGroups = catchAsync(async (req, res, next) => {
  const user_id = req.user.user_id;

  const groups = await CommunityGroup.getUserGroups(user_id);

  res.json({
    total: groups.length,
    groups,
  });
});

exports.getGroupFeed = catchAsync(async (req, res, next) => {
  const { group_id } = req.params;

  const group = await CommunityGroup.findById(group_id);
  if (!group) {
    return next(new AppError("Group not found", 404));
  }

  // Get posts from the group's course
  const posts = await SocialPost.getAll(group.course_id);

  res.json({
    group,
    total: posts.length,
    posts,
  });
});
