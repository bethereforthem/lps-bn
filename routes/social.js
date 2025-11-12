const express = require("express");
const {
  createPost,
  getAllPosts,
  getPostById,
  getUserPosts,
  updatePost,
  deletePost,
  toggleReaction,
  addComment,
  deleteComment,
} = require("../controllers/socialController");
const { authenticate } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const Joi = require("joi");

const router = express.Router();

const postSchema = Joi.object({
  course_id: Joi.number(),
  title: Joi.string(),
  content: Joi.string().required(),
  image_url: Joi.string().uri().allow(""),
  post_type: Joi.string().valid(
    "achievement",
    "insight",
    "question",
    "general"
  ),
});

const commentSchema = Joi.object({
  content: Joi.string().required(),
});

const reactionSchema = Joi.object({
  reaction_type: Joi.string().valid("like", "love", "celebrate"),
});

/**
 * @swagger
 * /api/social/posts:
 *   post:
 *     summary: Create a social post
 *     tags: [Social Community]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               course_id:
 *                 type: integer
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               image_url:
 *                 type: string
 *               post_type:
 *                 type: string
 *                 enum: [achievement, insight, question, general]
 *     responses:
 *       201:
 *         description: Post created
 */
router.post("/posts", authenticate, validate(postSchema), createPost);

/**
 * @swagger
 * /api/social/posts:
 *   get:
 *     summary: Get all social posts (with optional course filter)
 *     tags: [Social Community]
 *     parameters:
 *       - in: query
 *         name: course_id
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of posts
 */
router.get("/posts", getAllPosts);

/**
 * @swagger
 * /api/social/posts/my-posts:
 *   get:
 *     summary: Get current user's posts
 *     tags: [Social Community]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User's posts
 */
router.get("/posts/my-posts", authenticate, getUserPosts);

/**
 * @swagger
 * /api/social/posts/{post_id}:
 *   get:
 *     summary: Get post by ID with comments and reactions
 *     tags: [Social Community]
 *     parameters:
 *       - in: path
 *         name: post_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Post details
 */
router.get("/posts/:post_id", getPostById);

/**
 * @swagger
 * /api/social/posts/{post_id}:
 *   put:
 *     summary: Update post
 *     tags: [Social Community]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: post_id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               image_url:
 *                 type: string
 *     responses:
 *       200:
 *         description: Post updated
 */
router.put("/posts/:post_id", authenticate, updatePost);

/**
 * @swagger
 * /api/social/posts/{post_id}:
 *   delete:
 *     summary: Delete post
 *     tags: [Social Community]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: post_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Post deleted
 */
router.delete("/posts/:post_id", authenticate, deletePost);

/**
 * @swagger
 * /api/social/posts/{post_id}/react:
 *   post:
 *     summary: Toggle reaction (like/unlike) on post
 *     tags: [Social Community]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: post_id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reaction_type:
 *                 type: string
 *                 enum: [like, love, celebrate]
 *     responses:
 *       200:
 *         description: Reaction toggled
 */
router.post(
  "/posts/:post_id/react",
  authenticate,
  validate(reactionSchema),
  toggleReaction
);

/**
 * @swagger
 * /api/social/posts/{post_id}/comments:
 *   post:
 *     summary: Add comment to post
 *     tags: [Social Community]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: post_id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               content:
 *                 type: string
 *     responses:
 *       201:
 *         description: Comment added
 */
router.post(
  "/posts/:post_id/comments",
  authenticate,
  validate(commentSchema),
  addComment
);

/**
 * @swagger
 * /api/social/posts/{post_id}/comments/{comment_id}:
 *   delete:
 *     summary: Delete comment
 *     tags: [Social Community]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: post_id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: comment_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Comment deleted
 */
router.delete(
  "/posts/:post_id/comments/:comment_id",
  authenticate,
  deleteComment
);

module.exports = router;
