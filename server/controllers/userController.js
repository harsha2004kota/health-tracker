/**
 * User Controller — Profile management & photo upload
 */
const User = require('../models/User');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ── Multer config (local storage fallback) ────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads/avatars');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `avatar-${req.user._id}-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext && mime) return cb(null, true);
  cb(new Error('Only images are allowed (jpeg, jpg, png, webp)'));
};

exports.upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

// ── GET /api/user/profile ─────────────────────────────────
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, user: user.toPublicJSON() });
  } catch (err) { next(err); }
};

// ── PUT /api/user/profile ─────────────────────────────────
exports.updateProfile = async (req, res, next) => {
  try {
    // Only allow safe fields
    const allowed = ['name', 'profile', 'preferences', 'dailyGoals'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true, runValidators: true,
    });
    res.json({ success: true, message: 'Profile updated', user: user.toPublicJSON() });
  } catch (err) { next(err); }
};

// ── POST /api/user/avatar ─────────────────────────────────
exports.uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided' });
    }
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { 'avatar.url': avatarUrl },
      { new: true }
    );
    res.json({ success: true, message: 'Avatar uploaded', avatar: user.avatar });
  } catch (err) { next(err); }
};

// ── PUT /api/user/change-password ─────────────────────────
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) { next(err); }
};

// ── DELETE /api/user/account ──────────────────────────────
exports.deleteAccount = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { isActive: false });
    res.json({ success: true, message: 'Account deactivated' });
  } catch (err) { next(err); }
};

// ── GET /api/user/stats ───────────────────────────────────
exports.getUserStats = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const HealthData = require('../models/HealthData');
    const Workout    = require('../models/Workout');
    const Goal       = require('../models/Goal');

    const [totalLogs, totalWorkouts, activeGoals, completedGoals] = await Promise.all([
      HealthData.countDocuments({ user: req.user._id }),
      Workout.countDocuments({ user: req.user._id }),
      Goal.countDocuments({ user: req.user._id, status: 'active' }),
      Goal.countDocuments({ user: req.user._id, status: 'completed' }),
    ]);

    res.json({
      success: true,
      stats: {
        totalLogs,
        totalWorkouts,
        activeGoals,
        completedGoals,
        streak:  user.streak,
        points:  user.points,
        level:   user.level,
        badges:  user.badges,
        memberSince: user.createdAt,
      },
    });
  } catch (err) { next(err); }
};
