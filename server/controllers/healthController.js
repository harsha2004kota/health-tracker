/**
 * Health Data Controller
 * CRUD for daily health metrics + analytics aggregations
 */
const HealthData = require('../models/HealthData');
const User = require('../models/User');

// ── POST /api/health — Log today's data ──────────────────
exports.logHealth = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Upsert: one record per user per day
    const data = await HealthData.findOneAndUpdate(
      { user: req.user._id, date: today },
      { ...req.body, user: req.user._id, date: today },
      { upsert: true, new: true, runValidators: true }
    );

    // Update user profile weight/height if provided
    const profileUpdates = {};
    if (req.body.weight) profileUpdates['profile.weight'] = req.body.weight;
    if (req.body.height) profileUpdates['profile.height'] = req.body.height;
    if (Object.keys(profileUpdates).length) {
      await User.findByIdAndUpdate(req.user._id, profileUpdates);
    }

    res.status(201).json({ success: true, message: 'Health data logged', data });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/health/today ─────────────────────────────────
exports.getToday = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const data = await HealthData.findOne({
      user: req.user._id,
      date: { $gte: today, $lt: tomorrow },
    });

    res.json({ success: true, data: data || null });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/health/history?days=30 ──────────────────────
exports.getHistory = async (req, res, next) => {
  try {
    const days  = parseInt(req.query.days)  || 30;
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || days;
    const skip  = (page - 1) * limit;

    const since = new Date();
    since.setDate(since.getDate() - days);

    const [data, total] = await Promise.all([
      HealthData.find({ user: req.user._id, date: { $gte: since } })
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      HealthData.countDocuments({ user: req.user._id, date: { $gte: since } }),
    ]);

    res.json({ success: true, data, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/health/analytics ─────────────────────────────
exports.getAnalytics = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const since = new Date();
    since.setDate(since.getDate() - days);

    const records = await HealthData.find({
      user: req.user._id,
      date: { $gte: since },
    }).sort({ date: 1 }).lean();

    if (!records.length) {
      return res.json({ success: true, analytics: null });
    }

    // Aggregation helpers
    const avg = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
    const max = (arr) => arr.length ? Math.max(...arr) : 0;
    const min = (arr) => arr.length ? Math.min(...arr) : 0;

    const steps    = records.map(r => r.steps || 0).filter(Boolean);
    const calories = records.map(r => r.nutrition?.caloriesConsumed || 0).filter(Boolean);
    const water    = records.map(r => r.waterIntake || 0).filter(Boolean);
    const sleep    = records.map(r => r.sleep?.duration || 0).filter(Boolean);
    const hr       = records.map(r => r.heartRate?.resting || 0).filter(Boolean);
    const weight   = records.map(r => r.weight || 0).filter(Boolean);
    const mood     = records.map(r => r.mood || 0).filter(Boolean);

    const analytics = {
      period: { days, from: since, to: new Date() },
      steps:    { avg: Math.round(avg(steps)),   max: max(steps),   min: min(steps),   total: steps.reduce((a,b) => a+b, 0) },
      calories: { avg: Math.round(avg(calories)), max: max(calories), total: calories.reduce((a,b) => a+b, 0) },
      water:    { avg: Math.round(avg(water)),    max: max(water) },
      sleep:    { avg: parseFloat(avg(sleep).toFixed(1)), max: max(sleep), min: min(sleep) },
      heartRate:{ avg: Math.round(avg(hr)),       max: max(hr),    min: min(hr) },
      weight:   { latest: weight[weight.length-1], start: weight[0], change: weight.length > 1 ? parseFloat((weight[weight.length-1] - weight[0]).toFixed(1)) : 0 },
      mood:     { avg: parseFloat(avg(mood).toFixed(1)) },
      chartData: records.map(r => ({
        date:     r.date,
        steps:    r.steps || 0,
        calories: r.nutrition?.caloriesConsumed || 0,
        water:    r.waterIntake || 0,
        sleep:    r.sleep?.duration || 0,
        weight:   r.weight || null,
        heartRate:r.heartRate?.resting || null,
        mood:     r.mood || null,
      })),
    };

    res.json({ success: true, analytics });
  } catch (err) {
    next(err);
  }
};

// ── PUT /api/health/:id ───────────────────────────────────
exports.updateHealth = async (req, res, next) => {
  try {
    const data = await HealthData.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!data) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/health/:id ────────────────────────────────
exports.deleteHealth = async (req, res, next) => {
  try {
    const data = await HealthData.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!data) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, message: 'Record deleted' });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/health/summary ───────────────────────────────
exports.getSummary = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const user = await User.findById(req.user._id);
    const todayData = await HealthData.findOne({ user: req.user._id, date: { $gte: today } });
    const weekData  = await HealthData.find({ user: req.user._id, date: { $gte: weekAgo } });

    const weeklySteps = weekData.reduce((a, r) => a + (r.steps || 0), 0);
    const weeklyCalories = weekData.reduce((a, r) => a + (r.nutrition?.caloriesConsumed || 0), 0);

    res.json({
      success: true,
      summary: {
        today: todayData,
        user: { dailyGoals: user.dailyGoals, profile: user.profile },
        weekly: { steps: weeklySteps, calories: weeklyCalories, activeDays: weekData.length },
        streak: user.streak,
      },
    });
  } catch (err) {
    next(err);
  }
};
