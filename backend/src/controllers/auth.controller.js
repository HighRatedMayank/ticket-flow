const authService = require('../services/auth.service');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');

exports.register = catchAsync(async (req, res) => {
  const user = await authService.registerUser(req.body);
  const { accessToken, refreshToken } = authService.generateTokens(user._id);

  // Store refresh token in user document
  user.refreshTokens.push(refreshToken);
  await user.save({ validateBeforeSave: false });

  // Remove password from response
  user.password = undefined;

  res.status(201).json({
    status: 'success',
    data: { user, accessToken, refreshToken }
  });
});

exports.login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new ApiError(400, 'Please provide email and password');
  }

  const user = await authService.loginUser(email, password);
  const { accessToken, refreshToken } = authService.generateTokens(user._id);

  // Store refresh token
  user.refreshTokens.push(refreshToken);
  await user.save({ validateBeforeSave: false });

  user.password = undefined;

  res.status(200).json({
    status: 'success',
    data: { user, accessToken, refreshToken }
  });
});

exports.refreshToken = catchAsync(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    throw new ApiError(400, 'Refresh token is required');
  }

  const user = await authService.refreshAuth(refreshToken);
  
  // Rotate tokens
  user.refreshTokens = user.refreshTokens.filter(t => t !== refreshToken);
  const tokens = authService.generateTokens(user._id);
  user.refreshTokens.push(tokens.refreshToken);
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    status: 'success',
    data: {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken
    }
  });
});

exports.logout = catchAsync(async (req, res) => {
  const { refreshToken } = req.body;
  
  if (refreshToken) {
    // Remove the specific refresh token
    const user = await req.user; // If we use it as protected route. Wait, better to get by ID or just decode here.
    // Instead of forcing authentication, let's just find the user that has this token
    const User = require('../models/User');
    await User.updateOne(
      { refreshTokens: refreshToken },
      { $pull: { refreshTokens: refreshToken } }
    );
  }

  res.status(200).json({
    status: 'success',
    data: null
  });
});

exports.getMe = catchAsync(async (req, res) => {
  res.status(200).json({
    status: 'success',
    data: {
      user: req.user
    }
  });
});
