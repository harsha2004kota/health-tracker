/**
 * HealthData Model
 * Daily health metrics snapshot per user per day
 */
const mongoose = require('mongoose');

const HealthDataSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
      default: () => new Date().setHours(0, 0, 0, 0),
    },

    // ── Vitals ────────────────────────────────────────────
    weight:    { type: Number, min: 10, max: 500 },  // kg
    height:    { type: Number, min: 50, max: 300 },  // cm
    heartRate: {
      resting:  { type: Number, min: 30, max: 250 },
      max:      { type: Number, min: 30, max: 250 },
      average:  { type: Number, min: 30, max: 250 },
    },
    bloodPressure: {
      systolic:  { type: Number, min: 60, max: 250 },
      diastolic: { type: Number, min: 40, max: 150 },
    },
    bloodOxygen:   { type: Number, min: 50, max: 100 }, // SpO2 %
    bodyTemperature: { type: Number, min: 30, max: 45 }, // °C

    // ── Activity ──────────────────────────────────────────
    steps:          { type: Number, default: 0, min: 0 },
    distance:       { type: Number, default: 0, min: 0 }, // km
    activeMinutes:  { type: Number, default: 0, min: 0 },
    caloriesBurned: { type: Number, default: 0, min: 0 },
    floors:         { type: Number, default: 0, min: 0 },

    // ── Nutrition ─────────────────────────────────────────
    nutrition: {
      caloriesConsumed: { type: Number, default: 0, min: 0 },
      protein:   { type: Number, default: 0, min: 0 }, // g
      carbs:     { type: Number, default: 0, min: 0 }, // g
      fat:       { type: Number, default: 0, min: 0 }, // g
      fiber:     { type: Number, default: 0, min: 0 }, // g
      sugar:     { type: Number, default: 0, min: 0 }, // g
    },
    waterIntake: { type: Number, default: 0, min: 0 }, // ml

    // ── Sleep ─────────────────────────────────────────────
    sleep: {
      duration:  { type: Number, min: 0, max: 24 }, // hours
      bedtime:   { type: String }, // "22:30"
      wakeTime:  { type: String }, // "06:30"
      quality:   { type: Number, min: 1, max: 10 },
      deepSleep: { type: Number, min: 0 }, // hours
      remSleep:  { type: Number, min: 0 }, // hours
    },

    // ── Mental Health ─────────────────────────────────────
    mood:        { type: Number, min: 1, max: 10 },
    stressLevel: { type: Number, min: 1, max: 10 },
    energyLevel: { type: Number, min: 1, max: 10 },

    // ── Notes ─────────────────────────────────────────────
    notes: { type: String, maxlength: 500 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// ── Compound index: one entry per user per day ─────────
HealthDataSchema.index({ user: 1, date: -1 });
HealthDataSchema.index({ user: 1, date: 1 }, { unique: true });

// ── Virtual: BMI from today's weight/height ───────────
HealthDataSchema.virtual('bmi').get(function () {
  if (!this.height || !this.weight) return null;
  return parseFloat((this.weight / Math.pow(this.height / 100, 2)).toFixed(1));
});

HealthDataSchema.virtual('bmiStatus').get(function () {
  const bmi = this.bmi;
  if (!bmi) return null;
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25)   return 'Normal';
  if (bmi < 30)   return 'Overweight';
  return 'Obese';
});

module.exports = mongoose.model('HealthData', HealthDataSchema);
