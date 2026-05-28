/**
 * User Model
 * Stores account info, profile details, and preferences
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema(
  {
    // ── Account ────────────────────────────────────────────
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // never returned in queries by default
    },
    avatar: {
      url:       { type: String, default: '' },
      publicId:  { type: String, default: '' },
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },

    // ── Physical Profile ───────────────────────────────────
    profile: {
      dateOfBirth: { type: Date },
      gender:      { type: String, enum: ['male', 'female', 'other', ''] },
      height:      { type: Number, min: 50, max: 300 },   // cm
      weight:      { type: Number, min: 10, max: 500 },   // kg
      bloodType:   { type: String, enum: ['A+','A-','B+','B-','AB+','AB-','O+','O-',''] },
      activityLevel: {
        type: String,
        enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'],
        default: 'moderate',
      },
      fitnessGoal: {
        type: String,
        enum: ['lose_weight', 'gain_muscle', 'maintain', 'improve_endurance', 'general_health'],
        default: 'general_health',
      },
    },

    // ── Preferences ────────────────────────────────────────
    preferences: {
      theme:       { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
      units:       { type: String, enum: ['metric', 'imperial'], default: 'metric' },
      notifications: {
        email:   { type: Boolean, default: true },
        push:    { type: Boolean, default: true },
        reminders: {
          water:    { type: Boolean, default: true },
          workout:  { type: Boolean, default: true },
          sleep:    { type: Boolean, default: true },
          meals:    { type: Boolean, default: false },
        },
      },
    },

    // ── Daily Goals (user-configurable) ───────────────────
    dailyGoals: {
      steps:        { type: Number, default: 10000 },
      calories:     { type: Number, default: 2000 },
      water:        { type: Number, default: 2500 }, // ml
      sleep:        { type: Number, default: 8 },    // hours
      activeMinutes:{ type: Number, default: 30 },
    },

    // ── Security ───────────────────────────────────────────
    refreshToken:        { type: String, select: false },
    resetPasswordToken:  { type: String, select: false },
    resetPasswordExpire: { type: Date,   select: false },
    isEmailVerified:     { type: Boolean, default: false },
    emailVerifyToken:    { type: String,  select: false },
    lastLogin:           { type: Date },
    isActive:            { type: Boolean, default: true },

    // ── Streaks & Gamification ────────────────────────────
    streak: {
      current: { type: Number, default: 0 },
      longest: { type: Number, default: 0 },
      lastActive: { type: Date },
    },
    points:     { type: Number, default: 0 },
    level:      { type: Number, default: 1 },
    badges:     [{ type: String }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Indexes ─────────────────────────────────────────────
UserSchema.index({ email: 1 });
UserSchema.index({ createdAt: -1 });

// ── Virtuals ─────────────────────────────────────────────
UserSchema.virtual('age').get(function () {
  if (!this.profile?.dateOfBirth) return null;
  const today = new Date();
  const birth = new Date(this.profile.dateOfBirth);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
});

UserSchema.virtual('bmi').get(function () {
  const { height, weight } = this.profile || {};
  if (!height || !weight) return null;
  return parseFloat((weight / Math.pow(height / 100, 2)).toFixed(1));
});

// ── Pre-save: hash password ───────────────────────────────
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Instance Methods ─────────────────────────────────────
UserSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

UserSchema.methods.toPublicJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpire;
  delete obj.emailVerifyToken;
  return obj;
};

module.exports = mongoose.model('User', UserSchema);
