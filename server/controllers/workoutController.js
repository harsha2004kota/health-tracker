/**
 * Workout Controller
 */
const Workout = require('../models/Workout');

exports.createWorkout = async (req, res, next) => {
  try {
    const workout = await Workout.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, workout });
  } catch (err) { next(err); }
};

exports.getWorkouts = async (req, res, next) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip  = (page - 1) * limit;
    const filter = { user: req.user._id };
    if (req.query.type)   filter.type = req.query.type;
    if (req.query.template) filter.isTemplate = true;

    const [workouts, total] = await Promise.all([
      Workout.find(filter).sort({ date: -1 }).skip(skip).limit(limit),
      Workout.countDocuments(filter),
    ]);
    res.json({ success: true, workouts, total, page, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

exports.getWorkout = async (req, res, next) => {
  try {
    const workout = await Workout.findOne({ _id: req.params.id, user: req.user._id });
    if (!workout) return res.status(404).json({ success: false, message: 'Workout not found' });
    res.json({ success: true, workout });
  } catch (err) { next(err); }
};

exports.updateWorkout = async (req, res, next) => {
  try {
    const workout = await Workout.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!workout) return res.status(404).json({ success: false, message: 'Workout not found' });
    res.json({ success: true, workout });
  } catch (err) { next(err); }
};

exports.deleteWorkout = async (req, res, next) => {
  try {
    const workout = await Workout.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!workout) return res.status(404).json({ success: false, message: 'Workout not found' });
    res.json({ success: true, message: 'Workout deleted' });
  } catch (err) { next(err); }
};

exports.getStats = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const since = new Date();
    since.setDate(since.getDate() - days);

    const workouts = await Workout.find({ user: req.user._id, date: { $gte: since } }).lean();
    const totalCalories = workouts.reduce((a, w) => a + (w.totalCalories || 0), 0);
    const totalDuration = workouts.reduce((a, w) => a + (w.totalDuration || 0), 0);

    const byType = workouts.reduce((acc, w) => {
      acc[w.type] = (acc[w.type] || 0) + 1;
      return acc;
    }, {});

    res.json({
      success: true,
      stats: {
        totalSessions: workouts.length,
        totalCalories,
        totalDuration,
        avgDuration: workouts.length ? Math.round(totalDuration / workouts.length) : 0,
        byType,
        period: { days, from: since },
      },
    });
  } catch (err) { next(err); }
};
