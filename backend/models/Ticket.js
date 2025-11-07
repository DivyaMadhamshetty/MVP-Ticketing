const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const CommentSchema = new Schema({
  author: String,
  body: String,
  createdAt: { type: Date, default: Date.now }
});

const TicketSchema = new Schema({
  title: { type: String, required: true },
  description: String,
  status: { type: String, enum: ['New','In Progress','Done'], default: 'New' },
  priority: { type: String, enum: ['High','Medium','Low'], default: 'Medium' },
  assignedTo: String,
  createdBy: String,
  comments: [CommentSchema],
}, { timestamps: true });

module.exports = mongoose.model('Ticket', TicketSchema);
