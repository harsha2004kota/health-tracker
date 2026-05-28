/**
 * AI Insights — Personalized health recommendations
 */
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { aiAPI } from '../utils/api';
import { FiZap, FiAlertTriangle, FiCheckCircle, FiRefreshCw } from 'react-icons/fi';

const SeverityBadge = ({ severity }) => {
  const map = { high: 'badge-red', medium: 'badge-orange', low: 'badge-blue' };
  return <span className={`badge ${map[severity] || 'badge-blue'}`}>{severity}</span>;
};

function InsightCard({ item, type, delay }) {
  const bgMap = {
    warning:     'border-l-4 border-red-400 bg-red-50 dark:bg-red-900/10',
    suggestion:  'border-l-4 border-orange-400 bg-orange-50 dark:bg-orange-900/10',
    achievement: 'border-l-4 border-primary-400 bg-primary-50 dark:bg-primary-900/10',
  };
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className={`p-4 rounded-xl ${bgMap[type]}`}>
      <div className="flex items-start gap-3">
        <span className="text-2xl flex-shrink-0">{item.icon}</span>
        <div className="flex-1">
          <p className="text-sm text-gray-800 dark:text-gray-200 font-medium">{item.message}</p>
          {item.severity && (
            <div className="mt-2">
              <SeverityBadge severity={item.severity} />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function AIInsights() {
  const [insights,  setInsights]  = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [refreshing,setRefreshing]= useState(false);

  const load = async () => {
    try {
      const res = await aiAPI.getSuggestions();
      setInsights(res.data.insights);
    } catch (_) {}
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(); }, []);

  const handleRefresh = () => { setRefreshing(true); load(); };

  if (loading) {
    return <div className="space-y-3">{Array.from({length:6}).map((_,i) => <div key={i} className="shimmer h-20 rounded-xl"/>)}</div>;
  }

  if (!insights) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-5xl mb-4">🤖</p>
        <h3 className="text-lg font-semibold">No data to analyze yet</h3>
        <p className="text-gray-500 text-sm mt-1">Log some health data to get AI-powered recommendations</p>
      </div>
    );
  }

  const scoreColor = insights.score >= 80 ? '#22c55e' : insights.score >= 60 ? '#f97316' : '#ef4444';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FiZap className="text-primary-500" /> AI Health Insights
          </h1>
          <p className="text-sm text-gray-500">Personalized recommendations based on your data</p>
        </div>
        <button onClick={handleRefresh} disabled={refreshing}
          className="btn-ghost gap-2 text-sm">
          <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </motion.div>

      {/* Health Score Banner */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="premium-card p-6 flex items-center gap-6 overflow-hidden relative">
        <div className="absolute inset-0 opacity-5" style={{ background: `radial-gradient(circle at 80% 50%, ${scoreColor}, transparent)` }} />
        <div className="relative z-10 text-center">
          <p className="text-6xl font-black" style={{ color: scoreColor }}>{insights.score}</p>
          <p className="text-xs text-gray-400 mt-1">Health Score</p>
        </div>
        <div className="flex-1 relative z-10">
          <p className="font-semibold text-gray-900 dark:text-white">
            {insights.score >= 80 ? '🏆 Excellent Health' : insights.score >= 60 ? '✅ Good Progress' : insights.score >= 40 ? '📈 Room to Improve' : '⚠️ Action Needed'}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Based on today's steps, hydration, sleep, and activity metrics.
          </p>
          {insights.achievements?.length > 0 && (
            <p className="text-sm text-primary-500 font-medium mt-2">
              🎉 {insights.achievements.length} achievement{insights.achievements.length !== 1 ? 's' : ''} today!
            </p>
          )}
        </div>
      </motion.div>

      {/* Achievements */}
      {insights.achievements?.length > 0 && (
        <div>
          <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-3">
            <FiCheckCircle className="text-primary-500" /> Today's Wins
          </h2>
          <div className="space-y-2">
            {insights.achievements.map((a, i) => <InsightCard key={i} item={a} type="achievement" delay={i * 0.05} />)}
          </div>
        </div>
      )}

      {/* Warnings */}
      {insights.warnings?.length > 0 && (
        <div>
          <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-3">
            <FiAlertTriangle className="text-red-500" /> Health Alerts
          </h2>
          <div className="space-y-2">
            {insights.warnings.map((w, i) => <InsightCard key={i} item={w} type="warning" delay={i * 0.05} />)}
          </div>
        </div>
      )}

      {/* Suggestions */}
      {insights.suggestions?.length > 0 && (
        <div>
          <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-3">
            <FiZap className="text-orange-500" /> Recommendations
          </h2>
          <div className="space-y-2">
            {insights.suggestions.map((s, i) => <InsightCard key={i} item={s} type="suggestion" delay={i * 0.05} />)}
          </div>
        </div>
      )}

      {/* Workout Plan Preview */}
      {insights.workoutPlan && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="premium-card p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-1">💪 {insights.workoutPlan.title}</h2>
          <p className="text-sm text-gray-500 mb-4">{insights.workoutPlan.description} · {insights.workoutPlan.weekly}</p>
          <div className="grid gap-2">
            {insights.workoutPlan.days?.slice(0, 3).map((d, i) => (
              <div key={i} className="flex gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                <span className="text-xs font-bold text-primary-500 w-20 flex-shrink-0">{d.day}</span>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{d.workout}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{d.details}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Diet Plan Preview */}
      {insights.dietPlan && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="premium-card p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-1">🥗 {insights.dietPlan.title}</h2>
          <div className="flex gap-4 text-sm text-gray-500 mb-4">
            <span>🔥 {insights.dietPlan.calories} kcal/day</span>
            <span>Protein: {insights.dietPlan.macros?.protein}</span>
            <span>Carbs: {insights.dietPlan.macros?.carbs}</span>
          </div>
          <div className="space-y-2">
            {insights.dietPlan.meals?.map((m, i) => (
              <div key={i} className="flex gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                <span className="text-xs font-bold text-accent-teal w-20 flex-shrink-0">{m.meal}</span>
                <p className="text-sm text-gray-700 dark:text-gray-300">{m.suggestion}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      <p className="text-center text-xs text-gray-400">
        Generated {new Date(insights.generatedAt).toLocaleString()} · AI analysis based on your logged health data
      </p>
    </div>
  );
}
