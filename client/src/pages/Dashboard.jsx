/**
 * Dashboard — Main health metrics overview
 * Hall-of-fame premium UI with live data
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import {
  FiActivity, FiDroplet, FiMoon, FiHeart, FiZap,
  FiTrendingUp, FiTrendingDown, FiArrowRight,
} from 'react-icons/fi';
import { GiMuscleUp, GiFootprint } from 'react-icons/gi';
import { MdOutlineLocalFireDepartment } from 'react-icons/md';
import { healthAPI, aiAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

// ── Animated number counter ───────────────────────────────
function AnimatedNumber({ value, suffix = '' }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = value || 0;
    if (start === end) { setDisplay(end); return; }
    const increment = end / 40;
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) { clearInterval(timer); setDisplay(end); }
      else setDisplay(Math.floor(start));
    }, 30);
    return () => clearInterval(timer);
  }, [value]);
  return <>{display.toLocaleString()}{suffix}</>;
}

// ── Metric Card ───────────────────────────────────────────
function MetricCard({ icon: Icon, label, value, unit, goal, color, gradient, trend, delay = 0 }) {
  const pct = goal ? Math.min(100, Math.round((value / goal) * 100)) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="premium-card p-5 relative overflow-hidden group">

      {/* Background glow */}
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity rounded-2xl ${gradient}`} />

      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${gradient} shadow-sm`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {trend !== undefined && (
          <span className={`flex items-center gap-1 text-xs font-medium ${trend >= 0 ? 'text-primary-500' : 'text-red-500'}`}>
            {trend >= 0 ? <FiTrendingUp className="w-3 h-3" /> : <FiTrendingDown className="w-3 h-3" />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>

      <div className="mb-3">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">
          <AnimatedNumber value={value} />
          <span className="text-sm font-normal text-gray-400 ml-1">{unit}</span>
        </p>
      </div>

      {pct !== null && (
        <div>
          <div className="flex justify-between text-xs text-gray-400 mb-1.5">
            <span>Progress</span>
            <span className="font-medium">{pct}%</span>
          </div>
          <div className="progress-bar">
            <motion.div
              className="progress-fill"
              style={{ background: gradient.includes('green') ? 'linear-gradient(90deg, #22c55e, #14b8a6)'
                                : gradient.includes('blue')  ? 'linear-gradient(90deg, #3b82f6, #8b5cf6)'
                                : gradient.includes('orange')? 'linear-gradient(90deg, #f97316, #eab308)'
                                :                              'linear-gradient(90deg, #ec4899, #8b5cf6)' }}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ delay: delay + 0.3, duration: 0.8, ease: 'easeOut' }} />
          </div>
          {goal && (
            <p className="text-xs text-gray-400 mt-1">Goal: {goal.toLocaleString()} {unit}</p>
          )}
        </div>
      )}
    </motion.div>
  );
}

// ── Health Score Ring ─────────────────────────────────────
function HealthScoreRing({ score = 0 }) {
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#f97316' : '#ef4444';
  const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Needs Work';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.1, type: 'spring' }}
      className="premium-card p-6 flex flex-col items-center text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-4">
        Health Score
      </p>
      <div className="w-28 h-28">
        <CircularProgressbar
          value={score}
          text={`${score}`}
          styles={buildStyles({
            pathColor: color,
            textColor:  color,
            trailColor: 'transparent',
            textSize: '22px',
            pathTransitionDuration: 1.2,
          })} />
      </div>
      <div className="mt-4">
        <span className="px-3 py-1 rounded-full text-xs font-semibold"
          style={{ background: `${color}20`, color }}>
          {label}
        </span>
      </div>
      <p className="text-xs text-gray-400 mt-2">Based on today's activity</p>
    </motion.div>
  );
}

// ── Streak Card ───────────────────────────────────────────
function StreakCard({ streak = 0, points = 0, level = 1 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="premium-card p-6 bg-gradient-to-br from-primary-500 to-accent-teal text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-12 translate-x-12" />
      <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/10 rounded-full translate-y-8 -translate-x-6" />
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-2xl">🔥</span>
          <div>
            <p className="text-3xl font-bold">{streak}</p>
            <p className="text-white/70 text-sm -mt-0.5">Day Streak</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div>
            <p className="font-bold text-lg">{points.toLocaleString()}</p>
            <p className="text-white/70 text-xs">Points</p>
          </div>
          <div className="w-px h-8 bg-white/20" />
          <div>
            <p className="font-bold text-lg">Lv.{level}</p>
            <p className="text-white/70 text-xs">Level</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [todayData, setTodayData] = useState(null);
  const [summary,   setSummary]   = useState(null);
  const [insights,  setInsights]  = useState(null);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [sumRes, insRes] = await Promise.allSettled([
          healthAPI.getSummary(),
          aiAPI.getSuggestions(),
        ]);
        if (sumRes.status === 'fulfilled') {
          setSummary(sumRes.value.data.summary);
          setTodayData(sumRes.value.data.summary?.today);
        }
        if (insRes.status === 'fulfilled') {
          setInsights(insRes.value.data.insights);
        }
      } catch (_) {
        // silent — show empty state
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const goals   = summary?.user?.dailyGoals || user?.dailyGoals || {};
  const profile = summary?.user?.profile    || user?.profile    || {};
  const today   = todayData || {};
  const score   = insights?.score || 0;
  const streak  = summary?.streak || {};

  const metrics = [
    { icon: GiFootprint,                  label: 'Steps',        value: today.steps         || 0, unit: 'steps', goal: goals.steps    || 10000, gradient: 'bg-gradient-health',  delay: 0.2 },
    { icon: MdOutlineLocalFireDepartment, label: 'Calories',     value: today.nutrition?.caloriesConsumed || 0, unit: 'kcal', goal: goals.calories || 2000, gradient: 'bg-gradient-energy',  delay: 0.25 },
    { icon: FiDroplet,                    label: 'Water Intake', value: today.waterIntake   || 0, unit: 'ml',  goal: goals.water    || 2500, gradient: 'bg-gradient-calm',    delay: 0.3 },
    { icon: FiMoon,                       label: 'Sleep',        value: today.sleep?.duration || 0, unit: 'hrs', goal: goals.sleep    || 8,    gradient: 'bg-gradient-calm',    delay: 0.35 },
    { icon: FiHeart,                      label: 'Heart Rate',   value: today.heartRate?.resting || 0, unit: 'bpm', goal: null,           gradient: 'bg-gradient-danger',  delay: 0.4 },
    { icon: FiActivity,                   label: 'Active Mins',  value: today.activeMinutes || 0, unit: 'min', goal: goals.activeMinutes || 30, gradient: 'bg-gradient-health',  delay: 0.45 },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="shimmer h-40 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'},{' '}
            <span className="gradient-text">{user?.name?.split(' ')[0]} 👋</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            {new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' })}
          </p>
        </div>
        <Link to="/log" className="btn-primary text-sm !py-2">
          <FiZap className="w-4 h-4" /> Log Today
        </Link>
      </motion.div>

      {/* Top Row: Score + Streak + BMI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <HealthScoreRing score={score} />
        <StreakCard streak={streak.current || 0} points={user?.points || 0} level={user?.level || 1} />

        {/* BMI Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="premium-card p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-3">BMI Status</p>
          {profile.weight && profile.height ? (() => {
            const bmi = parseFloat((profile.weight / Math.pow(profile.height / 100, 2)).toFixed(1));
            const st  = bmi < 18.5 ? { label:'Underweight', color:'#3b82f6'} : bmi < 25 ? {label:'Normal', color:'#22c55e'} : bmi < 30 ? {label:'Overweight', color:'#f97316'} : {label:'Obese', color:'#ef4444'};
            return (
              <div className="flex flex-col items-center text-center gap-3">
                <p className="text-5xl font-black" style={{ color: st.color }}>{bmi}</p>
                <span className="px-3 py-1 rounded-full text-sm font-semibold"
                  style={{ background: `${st.color}20`, color: st.color }}>
                  {st.label}
                </span>
                <div className="text-xs text-gray-400 space-y-0.5 w-full text-left">
                  <div className="flex justify-between"><span>Height</span><span className="font-medium">{profile.height} cm</span></div>
                  <div className="flex justify-between"><span>Weight</span><span className="font-medium">{profile.weight} kg</span></div>
                </div>
              </div>
            );
          })() : (
            <div className="text-center py-4">
              <p className="text-gray-400 text-sm mb-3">Set your height & weight in Profile</p>
              <Link to="/profile" className="text-primary-500 text-xs font-medium hover:underline flex items-center justify-center gap-1">
                Complete profile <FiArrowRight className="w-3 h-3" />
              </Link>
            </div>
          )}
        </motion.div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map(m => <MetricCard key={m.label} {...m} />)}
      </div>

      {/* AI Quick Tips */}
      {insights?.suggestions?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="premium-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-calm flex items-center justify-center">
                <FiZap className="w-4 h-4 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">AI Recommendations</h3>
            </div>
            <Link to="/ai" className="text-xs text-primary-500 font-medium hover:underline flex items-center gap-1">
              See all <FiArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {insights.suggestions.slice(0, 3).map((s, i) => (
              <div key={i} className="flex gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                <span className="text-xl flex-shrink-0">{s.icon}</span>
                <p className="text-sm text-gray-700 dark:text-gray-300">{s.message}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Weekly Summary */}
      {summary?.weekly && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="premium-card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">This Week</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { label: 'Active Days', value: summary.weekly.activeDays, icon: '📅', color: 'text-primary-500' },
              { label: 'Total Steps', value: summary.weekly.steps?.toLocaleString(), icon: '👟', color: 'text-blue-500' },
              { label: 'Calories', value: summary.weekly.calories?.toLocaleString(), icon: '🔥', color: 'text-orange-500' },
            ].map(item => (
              <div key={item.label} className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4">
                <span className="text-2xl">{item.icon}</span>
                <p className={`text-xl font-bold mt-1 ${item.color}`}>{item.value || 0}</p>
                <p className="text-xs text-gray-400 mt-0.5">{item.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 text-center">
            <Link to="/analytics" className="text-sm text-primary-500 hover:underline font-medium flex items-center justify-center gap-1">
              View full analytics <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      )}
    </div>
  );
}
