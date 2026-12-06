const mongoose = require('mongoose');

const CATEGORIES = ['Music', 'Tech', 'Business', 'Sports', 'Arts', 'Food', 'Education', 'Comedy', 'Other'];

const schema = new mongoose.Schema(
  {
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: { type: String, enum: CATEGORIES, required: true },
    venue: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    price: { type: Number, required: true, min: 0, default: 0 },
    capacity: { type: Number, required: true, min: 1 },
    booked: { type: Number, default: 0, min: 0 }, // seats already taken
    image: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['published', 'cancelled'], default: 'published' },
  },
  { timestamps: true }
);
schema.index({ title: 'text', description: 'text', city: 'text' });
schema.index({ status: 1, date: 1 });

schema.statics.CATEGORIES = CATEGORIES;
module.exports = mongoose.model('Event', schema);
