const Joi = require('joi');

const register = Joi.object({
  name: Joi.string().required().max(50),
  email: Joi.string().required().email(),
  password: Joi.string().required().min(6),
});

const login = Joi.object({
  email: Joi.string().required(),
  password: Joi.string().required(),
});

const refreshToken = Joi.object({
  refreshToken: Joi.string().required(),
});

module.exports = {
  register,
  login,
  refreshToken
};
