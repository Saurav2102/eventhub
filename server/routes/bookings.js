const router = require('express').Router();
const crypto = require('crypto');
const { body } = require('express-validator');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const { protect, authorize, validate } = require('../middleware/auth');

router.use(protect);

const makeCode = () => 'EH-' + crypto.randomBytes(4).toString('hex').toUpperCase();

// Book tickets. The seat check and increment happen in ONE atomic update,
// so two people can never buy the last seat at the same time.
router.post(
  '/',
  authorize('user'),
  [
    body('eventId').isMongoId().withMessage('Invalid event'),
    body('tickets').isInt({ min: 1, max: 10 }).withMessage('You can book 1 to 10 tickets'),
    body('attendeeName').trim().notEmpty().withMessage('Attendee name is required'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const tickets = Number(req.body.tickets);
      const ev = await Event.findOneAndUpdate(
        { _id: req.body.eventId, status: 'published', date: { $gt: new Date() }, $expr: { $lte: [{ $add: ['$booked', tickets] }, '$capacity'] } },
        { $inc: { booked: tickets } },
        { new: true }
      );
      if (!ev) {
        const exists = await Event.findById(req.body.eventId);
        if (!exists) return res.status(404).json({ message: 'Event not found' });
        if (exists.status !== 'published' || exists.date <= new Date()) return res.status(400).json({ message: 'This event is no longer open for booking' });
        return res.status(409).json({ message: `Only ${exists.capacity - exists.booked} ticket(s) left` });
      }
      try {
        const booking = await Booking.create({
          user: req.user._id, event: ev._id, attendeeName: req.body.attendeeName, tickets,
          totalAmount: ev.price * tickets, code: makeCode(),
        });
        res.status(201).json(booking);
      } catch (err) {
        await Event.updateOne({ _id: ev._id }, { $inc: { booked: -tickets } }); // roll back seats
        throw err;
      }
    } catch (e) { next(e); }
  }
);

router.get('/mine', async (req, res, next) => {
  try { res.json(await Booking.find({ user: req.user._id }).populate('event').sort({ createdAt: -1 })); } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const b = await Booking.findOne({ _id: req.params.id, user: req.user._id }).populate({ path: 'event', populate: { path: 'organizer', select: 'name' } });
    if (!b) return res.status(404).json({ message: 'Booking not found' });
    res.json(b);
  } catch (e) { next(e); }
});

router.put('/:id/cancel', async (req, res, next) => {
  try {
    const b = await Booking.findOne({ _id: req.params.id, user: req.user._id }).populate('event');
    if (!b) return res.status(404).json({ message: 'Booking not found' });
    if (b.status === 'cancelled') return res.status(400).json({ message: 'Booking is already cancelled' });
    if (b.event.date <= new Date()) return res.status(400).json({ message: 'Past events cannot be cancelled' });
    b.status = 'cancelled';
    await b.save();
    await Event.updateOne({ _id: b.event._id }, { $inc: { booked: -b.tickets } }); // free the seats
    res.json(b);
  } catch (e) { next(e); }
});

module.exports = router;
