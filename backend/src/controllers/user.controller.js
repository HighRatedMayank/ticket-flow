const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');

exports.getUsers = catchAsync(async (req, res) => {
  const users = await User.find().select('-refreshTokens');
  res.status(200).json({
    status: 'success',
    data: { users }
  });
});

exports.updateUserRole = catchAsync(async (req, res) => {
  const { role } = req.body;
  if (!role || !['user', 'admin'].includes(role)) {
    throw new ApiError(400, 'Invalid role');
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  user.role = role;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    status: 'success',
    data: { user }
  });
});
