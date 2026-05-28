/**
 * Validation Middleware
 * express-validator chains for each route
 */
const { body, param, query, validationResult } = require('express-validator');

// ── Handle Validation Errors ─────────────────────────────
exports.handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// ── Auth Validators ───────────────────────────────────────
exports.registerValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and a number'),
];

exports.loginValidator = [
  body('email')
    .trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Invalid email'),
  body('password')
    .notEmpty().withMessage('Password is required'),
];

// ── Health Data Validators ────────────────────────────────
exports.healthDataValidator = [
  body('weight').optional().isFloat({ min: 10, max: 500 }).withMessage('Weight must be between 10–500 kg'),
  body('height').optional().isFloat({ min: 50, max: 300 }).withMessage('Height must be between 50–300 cm'),
  body('steps').optional().isInt({ min: 0 }).withMessage('Steps must be a non-negative integer'),
  body('waterIntake').optional().isFloat({ min: 0 }).withMessage('Water intake must be non-negative'),
  body('sleep.duration').optional().isFloat({ min: 0, max: 24 }).withMessage('Sleep must be 0–24 hours'),
  body('heartRate.resting').optional().isInt({ min: 30, max: 250 }).withMessage('Heart rate must be 30–250 bpm'),
  body('mood').optional().isInt({ min: 1, max: 10 }).withMessage('Mood must be 1–10'),
];

// ── Goal Validators ───────────────────────────────────────
exports.goalValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }),
  body('category').isIn(['fitness','nutrition','sleep','mental','weight','hydration','custom'])
    .withMessage('Invalid category'),
  body('target.value').isFloat({ min: 0 }).withMessage('Target value must be a positive number'),
];

// ── Workout Validators ────────────────────────────────────
exports.workoutValidator = [
  body('name').trim().notEmpty().withMessage('Workout name is required').isLength({ max: 100 }),
  body('totalDuration').optional().isInt({ min: 0 }).withMessage('Duration must be non-negative'),
];

// ── Pagination Helper ─────────────────────────────────────
exports.paginationValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be >= 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1–100'),
];
