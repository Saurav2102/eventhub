// Optional demo data: npm run seed
// Organizer: organizer@eventhub.app / demo123   |   Attendee: user@eventhub.app / demo123
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Event = require('./models/Event');
const Booking = require('./models/Booking');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany({ email: /@eventhub\.app$/ }), Event.deleteMany({}), Booking.deleteMany({})]);
  const org = await User.create({ name: 'Riya Events Co.', email: 'organizer@eventhub.app', password: 'demo123', role: 'organizer' });
  await User.create({ name: 'Demo Attendee', email: 'user@eventhub.app', password: 'demo123', role: 'user' });
  const day = (n) => new Date(Date.now() + n * 864e5);
  await Event.insertMany([
    { title: 'Indie Music Night', description: 'Live sets from six rising indie bands under the open sky.', category: 'Music', venue: 'Open Air Arena', city: 'Delhi', date: day(10), price: 799, capacity: 200 },
    { title: 'DevConf India', description: 'A one-day conference on web, cloud and AI with hands-on workshops.', category: 'Tech', venue: 'Convention Centre', city: 'Bengaluru', date: day(20), price: 1499, capacity: 150 },
    { title: 'Startup Pitch Fest', description: 'Watch 20 founders pitch to investors and network over dinner.', category: 'Business', venue: 'Hotel Grand Hall', city: 'Mumbai', date: day(15), price: 999, capacity: 100 },
    { title: 'Street Food Carnival', description: 'Forty stalls, live cooking demos and a pizza-eating contest.', category: 'Food', venue: 'City Park', city: 'Delhi', date: day(7), price: 0, capacity: 500 },
    { title: 'Stand-up Comedy Evening', description: 'Four comedians, one stage, endless laughs.', category: 'Comedy', venue: 'The Laugh Club', city: 'Pune', date: day(12), price: 499, capacity: 80 },
    { title: 'Weekend Marathon 10K', description: 'Chip-timed 10K run with medals for every finisher.', category: 'Sports', venue: 'Marine Drive', city: 'Mumbai', date: day(30), price: 350, capacity: 1000 },
  ].map((e) => ({ ...e, organizer: org._id })));
  console.log('Seeded demo data.');
  process.exit(0);
})();
