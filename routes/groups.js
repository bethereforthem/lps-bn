const express = require("express");
const {
  createGroup,
  getAllGroups,
  getGroupsByCourse,
  getGroupById,
  joinGroup,
  leaveGroup,
  getMyGroups,
  getGroupFeed,
} = require("../controllers/groupController");
const { authenticate, authorize } = require("../middleware/auth");
const { validate } = require("../middleware/validation");
const Joi = require("joi");

const router = express.Router();

const groupSchema = Joi.object({
  course_id: Joi.number().required(),
  name: Joi.string().required(),
  description: Joi.string(),
});

/**
 * @swagger
 * /api/groups:
 *   post:
 *     summary: Create a community group
 *     tags: [Community Groups]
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
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Group created
 */
router.post("/", authenticate, validate(groupSchema), createGroup);

/**
 * @swagger
 * /api/groups:
 *   get:
 *     summary: Get all community groups
 *     tags: [Community Groups]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of groups
 */
router.get("/", authenticate, getAllGroups);

/**
 * @swagger
 * /api/groups/my-groups:
 *   get:
 *     summary: Get my joined groups
 *     tags: [Community Groups]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User's groups
 */
router.get("/my-groups", authenticate, getMyGroups);

/**
 * @swagger
 * /api/groups/course/{course_id}:
 *   get:
 *     summary: Get groups by course
 *     tags: [Community Groups]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: course_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Course groups
 */
router.get("/course/:course_id", authenticate, getGroupsByCourse);

/**
 * @swagger
 * /api/groups/{group_id}:
 *   get:
 *     summary: Get group details with members
 *     tags: [Community Groups]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: group_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Group details
 */
router.get("/:group_id", authenticate, getGroupById);

/**
 * @swagger
 * /api/groups/{group_id}/join:
 *   post:
 *     summary: Join a group
 *     tags: [Community Groups]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: group_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       201:
 *         description: Joined group
 */
router.post("/:group_id/join", authenticate, joinGroup);

/**
 * @swagger
 * /api/groups/{group_id}/leave:
 *   delete:
 *     summary: Leave a group
 *     tags: [Community Groups]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: group_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Left group
 */
router.delete("/:group_id/leave", authenticate, leaveGroup);

/**
 * @swagger
 * /api/groups/{group_id}/feed:
 *   get:
 *     summary: Get group feed (posts from group's course)
 *     tags: [Community Groups]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: group_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Group feed
 */
router.get("/:group_id/feed", authenticate, getGroupFeed);

module.exports = router;
