const Joi = require('joi');

const createTicket = Joi.object({
  title: Joi.string().required().max(100),
  description: Joi.string().required(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent'),
  category: Joi.string().required().valid('bug', 'feature_request', 'billing', 'technical_support', 'other'),
});

const updateTicket = Joi.object({
  title: Joi.string().max(100),
  description: Joi.string(),
  status: Joi.string().valid('open', 'in-progress', 'resolved', 'closed'),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent'),
  category: Joi.string().valid('bug', 'feature_request', 'billing', 'technical_support', 'other'),
  assignee: Joi.string().hex().length(24).allow(null) // Assuming MongoDB ObjectId
});

module.exports = {
  createTicket,
  updateTicket
};
