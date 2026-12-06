const router = require('express').Router();
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const User = require('../models/User');
const { protect, validate } = require('../middleware/auth');

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const pub = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Enter a valid email').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').isIn(['user', 'organizer']).withMessage('Role must be user or organizer'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { name, email, password, role } = req.body;
      if (await User.findOne({ email })) return res.status(409).json({ message: 'Email already registered' });
      const user = await User.create({ name, email, password, role });
      res.status(201).json({ token: sign(user._id), user: pub(user) });
    } catch (e) { next(e); }
  }
);

router.post(
  '/login',
  [body('email').isEmail().withMessage('Enter a valid email').normalizeEmail(), body('password').notEmpty().withMessage('Password is required')],
  validate,
  async (req, res, next) => {
    try {
      const user = await User.findOne({ email: req.body.email }).select('+password');
      if (!user || !(await user.matches(req.body.password))) return res.status(401).json({ message: 'Invalid email or password' });
      res.json({ token: sign(user._id), user: pub(user) });
    } catch (e) { next(e); }
  }
);

router.get('/me', protect, (req, res) => res.json({ user: pub(req.user) }));

module.exports = router;
