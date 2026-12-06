const router = require('express').Router();
const { body } = require('express-validator');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const User = require('../models/User');
const { protect, authorize, validate } = require('../middleware/auth');

const rules = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }).withMessage('Title is too long'),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 2000 }),
  body('category').isIn(Event.CATEGORIES).withMessage('Choose a valid category'),
  body('venue').trim().notEmpty().withMessage('Venue is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('date').isISO8601().withMessage('Enter a valid date and time'),
  body('price').isFloat({ min: 0 }).withMessage('Price cannot be negative'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
  body('image').optional({ values: 'falsy' }).isURL().withMessage('Image must be a valid URL'),
];
const fields = (b) => ({ title: b.title, description: b.description, category: b.category, venue: b.venue, city: b.city, date: b.date, price: b.price, capacity: b.capacity, image: b.image || '' });
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ---------- Public: search + filter + paginate upcoming events ----------
router.get('/', async (req, res, next) => {
  try {
    const { q, category, city, from, to, price, sort } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 9, 50);
    const f = { status: 'published', date: { $gte: new Date() } };
    if (q) f.$or = [{ title: new RegExp(escapeRe(q), 'i') }, { description: new RegExp(escapeRe(q), 'i') }];
    if (category) f.category = category;
    if (city) f.city = new RegExp(escapeRe(city), 'i');
    if (from) f.date.$gte = new Date(Math.max(new Date(from), new Date()));
    if (to) f.date.$lte = new Date(new Date(to).setHours(23, 59, 59, 999));
    if (price === 'free') f.price = 0;
    if (price === 'paid') f.price = { $gt: 0 };
    const order = { date: { date: 1 }, price_asc: { price: 1 }, price_desc: { price: -1 }, newest: { createdAt: -1 } }[sort] || { date: 1 };
    const [items, total] = await Promise.all([
      Event.find(f).populate('organizer', 'name').sort(order).skip((page - 1) * limit).limit(limit),
      Event.countDocuments(f),
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit) || 1 });
  } catch (e) { next(e); }
});

// ---------- Organizer: own events with revenue, dashboard stats ----------
router.get('/mine/list', protect, authorize('organizer'), async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).sort({ date: -1 }).lean();
    const rev = await Booking.aggregate([
      { $match: { event: { $in: events.map((e) => e._id) }, status: 'confirmed' } },
      { $group: { _id: '$event', revenue: { $sum: '$totalAmount' }, bookings: { $sum: 1 } } },
    ]);
    const map = Object.fromEntries(rev.map((r) => [String(r._id), r]));
    res.json(events.map((e) => ({ ...e, revenue: map[String(e._id)]?.revenue || 0, bookings: map[String(e._id)]?.bookings || 0 })));
  } catch (e) { next(e); }
});

// ---------- User: wishlist ----------
router.get('/saved/list', protect, async (req, res, next) => {
  try {
    const u = await User.findById(req.user._id).populate({ path: 'saved', populate: { path: 'organizer', select: 'name' } });
    res.json(u.saved.filter(Boolean));
  } catch (e) { next(e); }
});

router.post('/:id/save', protect, async (req, res, next) => {
  try {
    if (!(await Event.exists({ _id: req.params.id }))) return res.status(404).json({ message: 'Event not found' });
    const has = req.user.saved.some((id) => String(id) === req.params.id);
    await User.updateOne({ _id: req.user._id }, has ? { $pull: { saved: req.params.id } } : { $addToSet: { saved: req.params.id } });
    res.json({ saved: !has });
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const ev = await Event.findById(req.params.id).populate('organizer', 'name');
    if (!ev) return res.status(404).json({ message: 'Event not found' });
    res.json(ev);
  } catch (e) { next(e); }
});

router.post('/', protect, authorize('organizer'), rules, validate, async (req, res, next) => {
  try {
    if (new Date(req.body.date) <= new Date()) return res.status(400).json({ message: 'Event date must be in the future' });
    res.status(201).json(await Event.create({ ...fields(req.body), organizer: req.user._id }));
  } catch (e) { next(e); }
});

router.put('/:id', protect, authorize('organizer'), rules, validate, async (req, res, next) => {
  try {
    const ev = await Event.findOne({ _id: req.params.id, organizer: req.user._id });
    if (!ev) return res.status(404).json({ message: 'Event not found' });
    if (ev.status === 'cancelled') return res.status(400).json({ message: 'A cancelled event cannot be edited' });
    if (Number(req.body.capacity) < ev.booked) return res.status(400).json({ message: `Capacity cannot be below tickets already sold (${ev.booked})` });
    Object.assign(ev, fields(req.body));
    await ev.save();
    res.json(ev);
  } catch (e) { next(e); }
});

// Deleting an event with bookings cancels it (and its bookings) instead of erasing history
router.delete('/:id', protect, authorize('organizer'), async (req, res, next) => {
  try {
    const ev = await Event.findOne({ _id: req.params.id, organizer: req.user._id });
    if (!ev) return res.status(404).json({ message: 'Event not found' });
    const count = await Booking.countDocuments({ event: ev._id });
    if (count === 0) {
      await ev.deleteOne();
      return res.json({ message: 'Event deleted' });
    }
    await Booking.updateMany({ event: ev._id, status: 'confirmed' }, { status: 'cancelled' });
    ev.status = 'cancelled';
    ev.booked = 0;
    await ev.save();
    res.json({ message: 'Event cancelled and all bookings were cancelled' });
  } catch (e) { next(e); }
});

// Attendee list for the organizer who owns the event
router.get('/:id/attendees', protect, authorize('organizer'), async (req, res, next) => {
  try {
    const ev = await Event.findOne({ _id: req.params.id, organizer: req.user._id });
    if (!ev) return res.status(404).json({ message: 'Event not found' });
    const bookings = await Booking.find({ event: ev._id }).populate('user', 'name email').sort({ createdAt: -1 });
    res.json({ event: ev, bookings });
  } catch (e) { next(e); }
});

module.exports = router;
