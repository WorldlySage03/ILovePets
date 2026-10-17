const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    city: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    urgency: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    phone: { type: String, required: true, trim: true },
    status: { type: String, enum: ['pending', 'in-progress', 'rescued'], default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StrayReport', reportSchema);