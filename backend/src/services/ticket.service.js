const Ticket = require('../models/Ticket');
const auditService = require('./audit.service');
const ApiError = require('../utils/ApiError');

exports.createTicket = async (ticketData, userId) => {
  const ticket = await Ticket.create({ ...ticketData, creator: userId });
  await auditService.logAction('CREATE', ticket._id, userId, { ticket });
  return ticket;
};

exports.getTickets = async (query) => {
  const { page = 1, limit = 10, sortBy = 'createdAt:desc', search, ...filters } = query;

  // Build filter object
  const filterQuery = {};
  if (filters.status) filterQuery.status = filters.status;
  if (filters.priority) filterQuery.priority = filters.priority;
  if (filters.category) filterQuery.category = filters.category;
  if (filters.creator) filterQuery.creator = filters.creator;
  if (filters.assignee) filterQuery.assignee = filters.assignee;

  // Search
  if (search) {
    filterQuery.$text = { $search: search };
  }

  // Sorting
  const sortQuery = {};
  if (search) {
    sortQuery.score = { $meta: 'textScore' };
  } else {
    const [sortField, sortOrder] = sortBy.split(':');
    sortQuery[sortField] = sortOrder === 'desc' ? -1 : 1;
  }

  // Pagination
  const skip = (page - 1) * limit;

  const tickets = await Ticket.find(filterQuery)
    .sort(sortQuery)
    .skip(skip)
    .limit(limit)
    .populate('creator', 'name email role')
    .populate('assignee', 'name email role');

  const total = await Ticket.countDocuments(filterQuery);

  return { tickets, total, page: Number(page), pages: Math.ceil(total / limit) };
};

exports.getTicketById = async (id) => {
  const ticket = await Ticket.findById(id)
    .populate('creator', 'name email role')
    .populate('assignee', 'name email role');
  if (!ticket) {
    throw new ApiError(404, 'Ticket not found');
  }
  return ticket;
};

exports.updateTicket = async (id, updateData, userId, userRole) => {
  const ticket = await Ticket.findById(id);
  if (!ticket) {
    throw new ApiError(404, 'Ticket not found');
  }

  // Check permissions (creator can update, admins can update any)
  if (userRole !== 'admin' && ticket.creator.toString() !== userId.toString()) {
    throw new ApiError(403, 'Not authorized to update this ticket');
  }

  const action = ticket.status !== updateData.status ? 'STATUS_CHANGE' : 'UPDATE';
  const before = ticket.toObject();

  Object.assign(ticket, updateData);
  await ticket.save();

  const after = ticket.toObject();

  // Determine changed fields
  const changes = {};
  Object.keys(updateData).forEach(key => {
    if (before[key] !== after[key]) {
      changes[key] = { from: before[key], to: after[key] };
    }
  });

  if (Object.keys(changes).length > 0) {
    await auditService.logAction(action, ticket._id, userId, changes);
  }

  return ticket;
};

exports.deleteTicket = async (id, userId) => {
  const ticket = await Ticket.findById(id);
  if (!ticket) {
    throw new ApiError(404, 'Ticket not found');
  }

  // Soft delete
  ticket.isDeleted = true;
  await ticket.save();

  await auditService.logAction('DELETE', ticket._id, userId, { deleted: true });

  return ticket;
};

exports.getTicketStats = async () => {
  const stats = await Ticket.aggregate([
    { $match: { isDeleted: false } },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);
  
  const formattedStats = {
    open: 0,
    'in-progress': 0,
    resolved: 0,
    closed: 0,
    total: 0
  };

  stats.forEach(stat => {
    formattedStats[stat._id] = stat.count;
    formattedStats.total += stat.count;
  });

  return formattedStats;
};
