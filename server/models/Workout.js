/**
 * Workout Model
 * Exercise sessions and workout plans
 */
const mongoose = require('mongoose');

const ExerciseSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  category:  { type: String, enum: ['cardio', 'strength', 'flexibility', 'balance', 'hiit', 'yoga', 'other'] },
  sets:      { type: Number },
  reps:      { type: Number },
  weight:    { type: Number },   // kg
  duration:  { type: Number },   // minutes
  distance:  { type: Number },   // km
  calories:  { type: Number },
  restTime:  { type: Number },   // seconds
  notes:     { type: String },
}, { _id: false });

const WorkoutSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name:        { type: String, required: true, maxlength: 100 },
    description: { type: String, maxlength: 500 },
    date:        { type: Date, default: Date.now },
    type: {
      type: String,
      enum: ['strength', 'cardio', 'hiit', 'yoga', 'pilates', 'crossfit', 'sport', 'custom'],
      default: 'custom',
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'intermediate',
    },
    exercises:     [ExerciseSchema],
    totalDuration: { type: Number, min: 0 }, // minutes
    totalCalories: { type: Number, min: 0 },
    heartRateAvg:  { type: Number, min: 30, max: 250 },
    heartRateMax:  { type: Number, min: 30, max: 250 },
    feeling: {
      type: String,
      enum: ['terrible', 'bad', 'ok', 'good', 'great'],
    },
    notes: { type: String, maxlength: 500 },
    isTemplate: { type: Boolean, default: false },
    aiGenerated: { type: Boolean, default: false },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

WorkoutSchema.index({ user: 1, date: -1 });
WorkoutSchema.index({ user: 1, type: 1 });

module.exports = mongoose.model('Workout', WorkoutSchema);
