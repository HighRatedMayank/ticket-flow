const express = require('express');
const authController = require('../../controllers/auth.controller');
const authValidator = require('../../validators/auth.validator');
const validate = require('../../middleware/validate');
const { loginLimiter } = require('../../middleware/rateLimiter');
const { protect } = require('../../middleware/auth');

const router = express.Router();

router.post('/register', validate(authValidator.register), authController.register);
router.post('/login', loginLimiter, validate(authValidator.login), authController.login);
router.post('/refresh-token', validate(authValidator.refreshToken), authController.refreshToken);
router.post('/logout', authController.logout); // Logout doesn't strictly need protect if just passing refresh token
router.get('/me', protect, authController.getMe);

module.exports = router;
