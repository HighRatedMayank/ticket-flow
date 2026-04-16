const express = require('express');
const userController = require('../../controllers/user.controller');
const { protect, restrictTo } = require('../../middleware/auth');

const router = express.Router();

// All user routes are restricted to admin
router.use(protect);
router.use(restrictTo('admin'));

router.get('/', userController.getUsers);
router.patch('/:id/role', userController.updateUserRole);

module.exports = router;
