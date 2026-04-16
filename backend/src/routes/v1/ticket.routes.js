const express = require('express');
const ticketController = require('../../controllers/ticket.controller');
const ticketValidator = require('../../validators/ticket.validator');
const validate = require('../../middleware/validate');
const { protect, restrictTo } = require('../../middleware/auth');

const router = express.Router();

// All ticket routes require authentication
router.use(protect);

router
  .route('/')
  .get(ticketController.getTickets)
  .post(validate(ticketValidator.createTicket), ticketController.createTicket);

// Admin only routes
router.get('/stats/overview', restrictTo('admin'), ticketController.getStats);

router
  .route('/:id')
  .get(ticketController.getTicket)
  .patch(validate(ticketValidator.updateTicket), ticketController.updateTicket)
  .delete(restrictTo('admin'), ticketController.deleteTicket);

module.exports = router;
