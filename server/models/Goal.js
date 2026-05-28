/**
 * Goal Model
 * Daily + long-term health goals and achievement tracking
 */
const mongoose = require('mongoose');

const GoalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title:       { type: String, required: true, maxlength: 100 },
    description: { type: String, maxlength: 500 },
    category: {
      type: String,
      required: true,
      enum: ['fitness', 'nutrition', 'sleep', 'mental', 'weight', 'hydration', 'custom'],
    },
    type: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'one_time'],
      default: 'daily',
    },
    metric: {
      type: String,
      enum: ['steps', 'calories', 'water', 'sleep', 'weight', 'workout_minutes',
             'heart_rate', 'custom', 'percentage'],
    },
    target: {
      value: { type: Number, required: true },
      unit:  { type: String },
    },
    current: {
      value: { type: Number, default: 0 },
    },
    startDate: { type: Date, default: Date.now },
    endDate:   { type: Date },
    status: {
      type: String,
      enum: ['active', 'completed', 'paused', 'failed'],
      default: 'active',
    },
    completedAt: { type: Date },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    color:  { type: String, default: '#22c55e' },
    icon:   { type: String, default: '🎯' },
    reminder: {
      enabled: { type: Boolean, default: false },
      time:    { type: String }, // "08:00"
    },
    // Track daily progress snapshots
    progressHistory: [
      {
        date:  { type: Date },
        value: { type: Number },
        note:  { type: String },
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

GoalSchema.index({ user: 1, status: 1 });
GoalSchema.index({ user: 1, category: 1 });

// Virtual: percentage completion
GoalSchema.virtual('percentage').get(function () {
  if (!this.target?.value) return 0;
  return Math.min(100, Math.round((this.current.value / this.target.value) * 100));
});

module.exports = mongoose.model('Goal', GoalSchema);
