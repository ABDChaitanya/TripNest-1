const express = require('express');
const helmet = require('helmet');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const path = require('path');
dotenv.config({
  path: path.join(__dirname, './config.env')
});
const tourRouter = require('./routes/tourRouter');
const profileRouter = require('./routes/profileRouter');
const userRouter = require('./routes/userRouter');
const reviewRouter = require('./routes/reviewRouter');
const bookingRouter = require('./routes/bookingRouter');
const flightRouter = require('./routes/flightRouter');
const aiRouter = require('./routes/airouter');
const multer = require('multer');
const bookingController = require('./controllers/bookingController');
const cors = require("cors");
const mongoose = require('mongoose')
const app = express();
const port = process.env.PORT || 3000;
// const upload = multer({dest:})
app.use(helmet());
app.post(
  '/api/v1/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  bookingController.stripeWebhook
);

app.use(express.json({ limit: '500kb' }));
const accessOrigins = [
  ...(process.env.FRONTEND_URLS || process.env.FRONTEND_URL || '').split(','),
  'http://localhost:5173'
]
  .filter(Boolean)
  .map((origin) => origin.trim().replace(/\/+$/, ''));

app.use(cors({
  origin(origin, callback) {
    // Allow server-to-server and same-origin requests with no Origin header.
    callback(null, !origin || accessOrigins.includes(origin));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true
}));
// const limiter = rateLimit({
//   windowMs: 15 * 60 * 1000,
//   limit: 100,
//   standardHeaders: 'draft-8',
//   legacyHeaders: false,
//   ipv6Subnet: 56,
//     handler: (req, res) => {
//     console.log('🚨 RATE LIMIT EXCEEDED:', req.ip);

//     res.status(429).json({
//       status: 'fail',
//       message: 'Too many requests. Please try again later.'
//     });
//   }

// })
// app.use(limiter);
// General API limiter
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false
});
// Authentication limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false
});
// General API protection
app.use('/api', generalLimiter);

// Stricter authentication protection
app.use('/api/v1/users/login', authLimiter);
app.use('/api/v1/users/signup', authLimiter);

app.set("query parser", "extended");
app.use('/api/v1/flights', flightRouter);
app.use('/api/v1/profile', profileRouter);
app.use('/api/v1/tours', tourRouter);
app.use('/api/v1/users', userRouter);
app.use('/api/v1/reviews', reviewRouter);
app.use('/api/v1/bookings', bookingRouter);
app.use('/api/v1/ai', aiRouter);
const DB = process.env.DATABASE.replace(
  '<PASSWORD>',
  process.env.DB_PASSWORD
);

mongoose.connect(DB).then(() => {
  console.log('DB connection successful!');
});
app.listen(port, () => {
  console.log(`App is running on ${port}`)
})
