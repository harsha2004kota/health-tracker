/**
 * AI Health Recommendations Controller
 * Rule-based intelligent health analysis engine
 * Easily swappable with OpenAI / Anthropic API
 */
const User       = require('../models/User');
const HealthData = require('../models/HealthData');
const Workout    = require('../models/Workout');

// ── AI Engine: analyze health data & generate suggestions ─
const generateHealthInsights = (user, recentData, weeklyWorkouts) => {
  const suggestions = [];
  const warnings    = [];
  const achievements= [];
  const today       = recentData[0] || null;
  const profile     = user.profile || {};

  // ── BMI Analysis ───────────────────────────────────────
  if (profile.weight && profile.height) {
    const bmi = parseFloat((profile.weight / Math.pow(profile.height / 100, 2)).toFixed(1));
    if (bmi < 18.5) {
      warnings.push({ type: 'bmi', severity: 'high', message: `Your BMI is ${bmi} (Underweight). Consider increasing caloric intake with nutrient-dense foods.`, icon: '⚠️' });
    } else if (bmi >= 25 && bmi < 30) {
      suggestions.push({ type: 'bmi', priority: 'high', message: `Your BMI is ${bmi} (Overweight). Aim for 150 min/week of moderate cardio and a 300–500 calorie daily deficit.`, icon: '🏃' });
    } else if (bmi >= 30) {
      warnings.push({ type: 'bmi', severity: 'high', message: `Your BMI is ${bmi} (Obese). Consult a healthcare provider and consider a structured weight-loss program.`, icon: '🩺' });
    } else {
      achievements.push({ type: 'bmi', message: `Excellent! Your BMI of ${bmi} is in the healthy range (18.5–24.9). Keep it up!`, icon: '✅' });
    }
  }

  // ── Steps Analysis ─────────────────────────────────────
  if (today?.steps !== undefined) {
    const goalSteps = user.dailyGoals?.steps || 10000;
    const pct = Math.round((today.steps / goalSteps) * 100);
    if (today.steps < 3000) {
      warnings.push({ type: 'steps', severity: 'medium', message: `Only ${today.steps.toLocaleString()} steps today. Try a 20-min walk after meals — it adds ~2,000 steps!`, icon: '👟' });
    } else if (today.steps >= goalSteps) {
      achievements.push({ type: 'steps', message: `You hit your ${goalSteps.toLocaleString()} step goal! (${pct}%) Great work staying active.`, icon: '🎯' });
    } else {
      suggestions.push({ type: 'steps', priority: 'medium', message: `You're at ${pct}% of your step goal. A short 10-min walk can close the gap!`, icon: '🚶' });
    }
  }

  // ── Hydration Analysis ─────────────────────────────────
  if (today?.waterIntake !== undefined) {
    const goalWater = user.dailyGoals?.water || 2500;
    if (today.waterIntake < goalWater * 0.5) {
      warnings.push({ type: 'hydration', severity: 'medium', message: `Low hydration: ${today.waterIntake}ml / ${goalWater}ml target. Dehydration reduces energy by up to 20%.`, icon: '💧' });
    } else if (today.waterIntake >= goalWater) {
      achievements.push({ type: 'hydration', message: `Hydration goal reached! Proper hydration supports metabolism, focus, and joint health.`, icon: '🥤' });
    } else {
      suggestions.push({ type: 'hydration', priority: 'medium', message: `Drink ${goalWater - today.waterIntake}ml more water to reach your daily goal. Try keeping a water bottle at your desk.`, icon: '💧' });
    }
  }

  // ── Sleep Analysis ─────────────────────────────────────
  if (today?.sleep?.duration !== undefined) {
    const sl = today.sleep.duration;
    if (sl < 6) {
      warnings.push({ type: 'sleep', severity: 'high', message: `Only ${sl}h sleep last night. Chronic sleep deprivation increases cortisol and disrupts metabolism.`, icon: '😴' });
    } else if (sl >= 7 && sl <= 9) {
      achievements.push({ type: 'sleep', message: `Great sleep! ${sl}h is optimal for recovery, memory consolidation, and immune function.`, icon: '🌙' });
    } else if (sl > 9) {
      suggestions.push({ type: 'sleep', priority: 'low', message: `You slept ${sl}h. Oversleeping can indicate fatigue. Aim for a consistent 7–9h schedule.`, icon: '⏰' });
    }
  }

  // ── Heart Rate Analysis ────────────────────────────────
  if (today?.heartRate?.resting) {
    const hr = today.heartRate.resting;
    if (hr < 60) {
      achievements.push({ type: 'heartRate', message: `Resting HR of ${hr} bpm — excellent cardiovascular fitness. Athletes typically show 40–60 bpm.`, icon: '❤️' });
    } else if (hr > 100) {
      warnings.push({ type: 'heartRate', severity: 'high', message: `Resting HR of ${hr} bpm (tachycardia range). Stay hydrated and consult a doctor if persistent.`, icon: '❤️‍🔥' });
    }
  }

  // ── Workout Frequency ──────────────────────────────────
  const goal = profile.fitnessGoal;
  const wktCount = weeklyWorkouts.length;
  if (wktCount === 0) {
    suggestions.push({ type: 'workout', priority: 'high', message: `No workouts this week! Even 20 minutes of movement 3×/week improves cardiovascular health and mood.`, icon: '💪' });
  } else if (wktCount >= 4) {
    achievements.push({ type: 'workout', message: `${wktCount} workouts this week — outstanding consistency! Recovery days are equally important.`, icon: '🏆' });
  }

  // ── Goal-based recommendations ─────────────────────────
  const workoutPlan = getWorkoutPlan(goal, profile.activityLevel);
  const dietPlan    = getDietPlan(goal, profile);

  return {
    score:        calculateHealthScore(today, user, weeklyWorkouts),
    suggestions,
    warnings,
    achievements,
    workoutPlan,
    dietPlan,
    generatedAt: new Date(),
  };
};

const calculateHealthScore = (today, user, workouts) => {
  let score = 50; // baseline
  if (!today) return score;

  const goals = user.dailyGoals || {};

  // Steps (up to +15)
  if (today.steps) {
    const pct = today.steps / (goals.steps || 10000);
    score += Math.min(15, Math.round(pct * 15));
  }

  // Water (up to +10)
  if (today.waterIntake) {
    const pct = today.waterIntake / (goals.water || 2500);
    score += Math.min(10, Math.round(pct * 10));
  }

  // Sleep (up to +15)
  if (today.sleep?.duration) {
    const sl = today.sleep.duration;
    if (sl >= 7 && sl <= 9) score += 15;
    else if (sl >= 6) score += 8;
  }

  // Workout this week (up to +10)
  score += Math.min(10, workouts.length * 2.5);

  return Math.min(100, Math.max(0, Math.round(score)));
};

const getWorkoutPlan = (goal, level = 'moderate') => {
  const plans = {
    lose_weight: {
      title: 'Fat Loss Program',
      weekly: '4–5 days',
      description: 'High-intensity cardio + compound strength training to maximize caloric burn.',
      days: [
        { day: 'Monday',   workout: 'HIIT Cardio — 25 min', details: 'Jump squats, burpees, high knees, mountain climbers' },
        { day: 'Tuesday',  workout: 'Upper Body Strength', details: 'Push-ups, rows, shoulder press, tricep dips (3×12)' },
        { day: 'Wednesday',workout: 'Active Recovery', details: 'Yoga, foam rolling, light 20-min walk' },
        { day: 'Thursday', workout: 'Lower Body Strength', details: 'Squats, lunges, deadlifts, calf raises (3×12)' },
        { day: 'Friday',   workout: 'Cardio + Core', details: '30 min steady-state run + 15 min core circuit' },
        { day: 'Saturday', workout: 'Full Body HIIT', details: 'Tabata-style: 20s on, 10s off, 8 rounds' },
        { day: 'Sunday',   workout: 'Rest & Recovery', details: 'Stretching, sleep, meal prep' },
      ],
    },
    gain_muscle: {
      title: 'Hypertrophy Program',
      weekly: '4–5 days',
      description: 'Progressive overload strength training split for maximum muscle growth.',
      days: [
        { day: 'Monday',   workout: 'Chest & Triceps', details: 'Bench press, incline DB press, cable flies, skull crushers (4×8–12)' },
        { day: 'Tuesday',  workout: 'Back & Biceps', details: 'Pull-ups, barbell row, lat pulldown, curls (4×8–12)' },
        { day: 'Wednesday',workout: 'Rest / Light Cardio', details: '20-min walk, stretching' },
        { day: 'Thursday', workout: 'Shoulders & Arms', details: 'OHP, lateral raises, front raises, hammer curls (4×10)' },
        { day: 'Friday',   workout: 'Legs', details: 'Squat, leg press, Romanian deadlift, leg curls (4×8–12)' },
        { day: 'Saturday', workout: 'Full Body Power', details: 'Deadlift, power clean, box jumps, core (4×6)' },
        { day: 'Sunday',   workout: 'Rest & Recovery', details: 'Foam roll, sleep 8h+, high protein meals' },
      ],
    },
    general_health: {
      title: 'Balanced Wellness Program',
      weekly: '3–4 days',
      description: 'Blend of cardio, strength, and flexibility for overall wellness.',
      days: [
        { day: 'Monday',   workout: 'Strength Circuit', details: 'Full-body compound moves (3×10 each)' },
        { day: 'Wednesday',workout: 'Cardio — 30 min', details: 'Running, cycling, or swimming at moderate pace' },
        { day: 'Friday',   workout: 'Strength + Core', details: 'Upper/lower split + 15 min core routine' },
        { day: 'Sunday',   workout: 'Yoga / Flexibility', details: '45-min yoga session or deep stretching' },
      ],
    },
    improve_endurance: {
      title: 'Endurance Training',
      weekly: '5 days',
      description: 'Progressive aerobic training to build cardiovascular fitness.',
      days: [
        { day: 'Monday',   workout: 'Easy Run — 30 min', details: 'Zone 2 heart rate (60–70% max HR)' },
        { day: 'Tuesday',  workout: 'Cross Training', details: 'Cycling or swimming 45 min at moderate intensity' },
        { day: 'Wednesday',workout: 'Tempo Run — 25 min', details: 'Comfortably hard pace, Zone 3–4' },
        { day: 'Thursday', workout: 'Rest / Yoga', details: 'Stretching, foam rolling' },
        { day: 'Friday',   workout: 'Interval Training', details: '8×400m at 5K pace with 90s rest' },
        { day: 'Saturday', workout: 'Long Run — 45–60 min', details: 'Easy conversational pace' },
        { day: 'Sunday',   workout: 'Rest', details: 'Full recovery' },
      ],
    },
  };
  return plans[goal] || plans.general_health;
};

const getDietPlan = (goal, profile) => {
  const weight = profile.weight || 70;
  const plans = {
    lose_weight: {
      title: 'Caloric Deficit Nutrition Plan',
      calories: Math.round(weight * 27),
      macros: { protein: '35%', carbs: '35%', fat: '30%' },
      tips: [
        'Eat 25–30g protein per meal to preserve muscle during fat loss',
        'Fill half your plate with non-starchy vegetables at each meal',
        'Avoid liquid calories — stick to water, black coffee, and herbal tea',
        'Eat slowly and stop at 80% full — it takes 20 min for fullness signals',
        'Meal prep on Sunday to avoid impulsive food choices during the week',
      ],
      meals: [
        { meal: 'Breakfast', suggestion: 'Greek yogurt with berries + 2 boiled eggs' },
        { meal: 'Lunch',     suggestion: 'Grilled chicken salad with olive oil dressing' },
        { meal: 'Snack',     suggestion: 'Apple + 1 tbsp almond butter' },
        { meal: 'Dinner',    suggestion: 'Baked salmon + roasted broccoli + quinoa' },
      ],
    },
    gain_muscle: {
      title: 'Muscle Building Nutrition Plan',
      calories: Math.round(weight * 37),
      macros: { protein: '30%', carbs: '50%', fat: '20%' },
      tips: [
        `Aim for ${Math.round(weight * 2.2)}g protein/day (2.2g per kg body weight)`,
        'Eat every 3–4 hours to maintain a positive nitrogen balance',
        'Consume fast carbs + protein within 30 min post-workout',
        'Creatine monohydrate (5g/day) is the most evidence-backed supplement',
        'Prioritize sleep — 80% of muscle growth happens during sleep',
      ],
      meals: [
        { meal: 'Breakfast', suggestion: '5 whole eggs + oatmeal with banana + protein shake' },
        { meal: 'Lunch',     suggestion: '200g grilled chicken + 2 cups brown rice + broccoli' },
        { meal: 'Snack',     suggestion: 'Cottage cheese + mixed nuts' },
        { meal: 'Dinner',    suggestion: 'Lean beef stir-fry with rice noodles + vegetables' },
        { meal: 'Pre-sleep', suggestion: 'Casein protein shake or low-fat Greek yogurt' },
      ],
    },
    general_health: {
      title: 'Balanced Nutrition Plan',
      calories: Math.round(weight * 33),
      macros: { protein: '25%', carbs: '45%', fat: '30%' },
      tips: [
        'Follow the 80/20 rule — eat nutritiously 80% of the time',
        'Eat a rainbow of vegetables and fruits for micronutrient diversity',
        'Choose whole grains over refined grains for sustained energy',
        'Include omega-3 rich foods (salmon, walnuts, flaxseed) 3×/week',
        'Stay hydrated — drink water before each meal',
      ],
      meals: [
        { meal: 'Breakfast', suggestion: 'Overnight oats with chia seeds + berries' },
        { meal: 'Lunch',     suggestion: 'Turkey wrap with avocado + mixed green salad' },
        { meal: 'Snack',     suggestion: 'Hummus with veggie sticks' },
        { meal: 'Dinner',    suggestion: 'Grilled fish + sweet potato + steamed greens' },
      ],
    },
  };
  return plans[goal] || plans.general_health;
};

// ── GET /api/ai/suggestions ───────────────────────────────
exports.getSuggestions = async (req, res, next) => {
  try {
    const [user, recentData, weeklyWorkouts] = await Promise.all([
      User.findById(req.user._id),
      HealthData.find({ user: req.user._id }).sort({ date: -1 }).limit(7).lean(),
      Workout.find({
        user: req.user._id,
        date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      }).lean(),
    ]);

    const insights = generateHealthInsights(user, recentData, weeklyWorkouts);
    res.json({ success: true, insights });
  } catch (err) { next(err); }
};

// ── GET /api/ai/bmi ───────────────────────────────────────
exports.getBMIAnalysis = async (req, res, next) => {
  try {
    const { weight, height } = req.query;
    const w = parseFloat(weight);
    const h = parseFloat(height);

    if (!w || !h || w < 10 || h < 50) {
      return res.status(400).json({ success: false, message: 'Valid weight (kg) and height (cm) required' });
    }

    const bmi    = parseFloat((w / Math.pow(h / 100, 2)).toFixed(1));
    let status, color, risk, idealWeight;

    if      (bmi < 18.5) { status = 'Underweight'; color = '#3b82f6'; risk = 'Moderate'; }
    else if (bmi < 25)   { status = 'Normal';       color = '#22c55e'; risk = 'Low'; }
    else if (bmi < 30)   { status = 'Overweight';   color = '#f97316'; risk = 'Moderate'; }
    else if (bmi < 35)   { status = 'Obese Class I';  color = '#ef4444'; risk = 'High'; }
    else if (bmi < 40)   { status = 'Obese Class II'; color = '#dc2626'; risk = 'Very High'; }
    else                  { status = 'Obese Class III';color = '#991b1b'; risk = 'Extremely High'; }

    // Ideal weight range (BMI 18.5–24.9)
    const hM = h / 100;
    idealWeight = {
      min: parseFloat((18.5 * hM * hM).toFixed(1)),
      max: parseFloat((24.9 * hM * hM).toFixed(1)),
    };

    res.json({
      success: true,
      bmi: { value: bmi, status, color, risk, idealWeight,
             weightToLose: bmi > 25 ? parseFloat((w - idealWeight.max).toFixed(1)) : 0,
             weightToGain: bmi < 18.5 ? parseFloat((idealWeight.min - w).toFixed(1)) : 0,
      },
    });
  } catch (err) { next(err); }
};

// ── GET /api/ai/workout-plan ──────────────────────────────
exports.getWorkoutPlan = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const plan = getWorkoutPlan(user.profile?.fitnessGoal, user.profile?.activityLevel);
    res.json({ success: true, plan });
  } catch (err) { next(err); }
};

// ── GET /api/ai/diet-plan ─────────────────────────────────
exports.getDietPlan = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const plan = getDietPlan(user.profile?.fitnessGoal, user.profile);
    res.json({ success: true, plan });
  } catch (err) { next(err); }
};
