const ticketService = require('../services/ticket.service');
const catchAsync = require('../utils/catchAsync');
const auditService = require('../services/audit.service');

exports.createTicket = catchAsync(async (req, res) => {
  const ticket = await ticketService.createTicket(req.body, req.user._id);
  res.status(201).json({
    status: 'success',
    data: { ticket }
  });
});

exports.getTickets = catchAsync(async (req, res) => {
  // If not admin, restrict to own tickets unless specially handling it. 
  // Let's implement full list for simplicity, but only admin sees all, users see theirs
  const query = { ...req.query };
  if (req.user.role !== 'admin') {
    query.creator = req.user._id;
  }

  const result = await ticketService.getTickets(query);
  res.status(200).json({
    status: 'success',
    data: result
  });
});

exports.getTicket = catchAsync(async (req, res) => {
  const ticket = await ticketService.getTicketById(req.params.id);
  
  // Also get audit logs
  const logs = await auditService.getLogsForEntity(req.params.id);

  res.status(200).json({
    status: 'success',
    data: { ticket, logs }
  });
});

exports.updateTicket = catchAsync(async (req, res) => {
  const ticket = await ticketService.updateTicket(req.params.id, req.body, req.user._id, req.user.role);
  res.status(200).json({
    status: 'success',
    data: { ticket }
  });
});

exports.deleteTicket = catchAsync(async (req, res) => {
  await ticketService.deleteTicket(req.params.id, req.user._id);
  res.status(204).json({
    status: 'success',
    data: null
  });
});

exports.getStats = catchAsync(async (req, res) => {
  const stats = await ticketService.getTicketStats();
  res.status(200).json({
    status: 'success',
    data: { stats }
  });
});
