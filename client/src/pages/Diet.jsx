/**
 * Diet — AI-powered nutrition recommendations & meal plans
 */
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { aiAPI } from '../utils/api';
import { FiDroplet, FiRefreshCw } from 'react-icons/fi';

const macroColors = { protein: '#22c55e', carbs: '#3b82f6', fat: '#f97316' };

export default function Diet() {
  const [plan,     setPlan]     = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [tab,      setTab]      = useState('meals');

  useEffect(() => {
    aiAPI.getDietPlan()
      .then(r => setPlan(r.data.plan))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="space-y-3">{[1,2,3,4].map(i => <div key={i} className="shimmer h-24 rounded-2xl" />)}</div>;
  }

  if (!plan) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-5xl mb-4">🥗</p>
        <h3 className="text-lg font-semibold">No plan yet</h3>
        <p className="text-sm text-gray-500">Complete your profile to get a personalized diet plan</p>
      </div>
    );
  }

  // Parse macro percentages
  const macros = [
    { key: 'protein', label: 'Protein', value: parseInt(plan.macros?.protein) || 30 },
    { key: 'carbs',   label: 'Carbs',   value: parseInt(plan.macros?.carbs)   || 45 },
    { key: 'fat',     label: 'Fat',     value: parseInt(plan.macros?.fat)      || 25 },
  ];

  const mealIcons = { Breakfast:'🌅', Lunch:'☀️', Snack:'🍎', Dinner:'🌙', 'Pre-sleep':'🌛' };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          🥗 Diet & Nutrition Plan
        </h1>
        <p className="text-sm text-gray-500">AI-personalized based on your fitness goal</p>
      </motion.div>

      {/* Plan Banner */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="premium-card p-6 bg-gradient-to-br from-primary-500/10 to-accent-teal/10 border border-primary-200 dark:border-primary-800/30">
        <h2 className="font-bold text-gray-900 dark:text-white text-lg mb-1">{plan.title}</h2>
        <p className="text-3xl font-black text-primary-500">{plan.calories?.toLocaleString()} <span className="text-base font-normal text-gray-400">kcal/day</span></p>
        <div className="flex gap-3 mt-3">
          {macros.map(m => (
            <div key={m.key} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: macroColors[m.key] }} />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {m.label}: <strong style={{ color: macroColors[m.key] }}>{m.value}%</strong>
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Macro Distribution Bar */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="premium-card p-5">
        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Macro Distribution</p>
        <div className="flex rounded-xl overflow-hidden h-6">
          {macros.map((m, i) => (
            <motion.div key={m.key}
              initial={{ width: 0 }}
              animate={{ width: `${m.value}%` }}
              transition={{ delay: 0.3 + i * 0.1, duration: 0.6 }}
              className="relative group h-full flex items-center justify-center text-xs font-bold text-white"
              style={{ background: macroColors[m.key] }}>
              {m.value}%
            </motion.div>
          ))}
        </div>
        <div className="flex gap-4 mt-2">
          {macros.map(m => (
            <div key={m.key} className="flex items-center gap-1.5 text-xs">
              <div className="w-2 h-2 rounded-sm" style={{ background: macroColors[m.key] }} />
              <span className="text-gray-500">{m.label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-2">
        {['meals','tips'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${
              tab === t ? 'bg-primary-500 text-white' : 'btn-secondary'
            }`}>
            {t === 'meals' ? '🍽️ Meal Plan' : '💡 Nutrition Tips'}
          </button>
        ))}
      </div>

      {tab === 'meals' && (
        <motion.div key="meals" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          {plan.meals?.map((m, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              className="premium-card p-4 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-2xl flex-shrink-0">
                {mealIcons[m.meal] || '🍴'}
              </div>
              <div>
                <p className="text-xs font-bold text-primary-500 uppercase tracking-wide">{m.meal}</p>
                <p className="text-sm text-gray-700 dark:text-gray-300 mt-0.5">{m.suggestion}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {tab === 'tips' && (
        <motion.div key="tips" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          {plan.tips?.map((tip, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              className="flex gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50">
              <span className="text-primary-500 font-bold flex-shrink-0 mt-0.5">
                {String(i + 1).padStart(2, '0')}.
              </span>
              <p className="text-sm text-gray-700 dark:text-gray-300">{tip}</p>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Hydration reminder */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="premium-card p-5 flex items-center gap-4 border-l-4 border-blue-400">
        <FiDroplet className="w-8 h-8 text-blue-500 flex-shrink-0" />
        <div>
          <p className="font-semibold text-gray-900 dark:text-white text-sm">Stay Hydrated</p>
          <p className="text-xs text-gray-500 mt-0.5">
            Drink 2–3L of water daily. Hydration improves metabolism, energy, and nutrient absorption.
          </p>
        </div>
      </motion.div>

      <p className="text-center text-xs text-gray-400">
        This plan is generated by AI based on your fitness goal and body metrics. Consult a registered dietitian for medical nutrition therapy.
      </p>
    </div>
  );
}
