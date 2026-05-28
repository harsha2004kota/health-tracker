/**
 * Goal Controller — CRUD + progress updates
 */
const Goal = require('../models/Goal');

exports.createGoal = async (req, res, next) => {
  try {
    const goal = await Goal.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, goal });
  } catch (err) { next(err); }
};

exports.getGoals = async (req, res, next) => {
  try {
    const filter = { user: req.user._id };
    if (req.query.status)   filter.status   = req.query.status;
    if (req.query.category) filter.category = req.query.category;

    const goals = await Goal.find(filter).sort({ priority: -1, createdAt: -1 });
    res.json({ success: true, goals });
  } catch (err) { next(err); }
};

exports.getGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });
    res.json({ success: true, goal });
  } catch (err) { next(err); }
};

exports.updateGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });
    res.json({ success: true, goal });
  } catch (err) { next(err); }
};

exports.deleteGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });
    res.json({ success: true, message: 'Goal deleted' });
  } catch (err) { next(err); }
};

// ── PATCH /api/goals/:id/progress ────────────────────────
exports.updateProgress = async (req, res, next) => {
  try {
    const { value, note } = req.body;
    const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });

    goal.current.value = value;
    goal.progressHistory.push({ date: new Date(), value, note });

    // Auto-complete if target reached
    if (value >= goal.target.value && goal.status === 'active') {
      goal.status      = 'completed';
      goal.completedAt = new Date();
    }

    await goal.save();
    res.json({ success: true, goal, achieved: goal.status === 'completed' });
  } catch (err) { next(err); }
};
