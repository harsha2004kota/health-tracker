/**
 * Analytics — Interactive health charts & progress graphs
 */
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { healthAPI } from '../utils/api';
import { FiBarChart2, FiTrendingUp, FiCalendar } from 'react-icons/fi';

const COLORS = {
  steps:    '#22c55e',
  calories: '#f97316',
  water:    '#3b82f6',
  sleep:    '#8b5cf6',
  weight:   '#ec4899',
  heartRate:'#ef4444',
  mood:     '#14b8a6',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg p-3 text-sm">
      <p className="font-semibold text-gray-700 dark:text-gray-300 mb-2">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="font-medium">
          {p.name}: {p.value?.toLocaleString()}
        </p>
      ))}
    </div>
  );
};

const StatCard = ({ label, value, unit, color, icon }) => (
  <div className="premium-card p-4 text-center">
    <p className="text-2xl mb-1">{icon}</p>
    <p className="text-2xl font-bold" style={{ color }}>{value?.toLocaleString() || '--'}</p>
    <p className="text-xs text-gray-400">{label} {unit && `(${unit})`}</p>
  </div>
);

export default function Analytics() {
  const [data,    setData]    = useState(null);
  const [days,    setDays]    = useState(30);
  const [loading, setLoading] = useState(true);
  const [chart,   setChart]   = useState('overview');

  useEffect(() => {
    setLoading(true);
    healthAPI.getAnalytics(days)
      .then(r => setData(r.data.analytics))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [days]);

  const chartData = (data?.chartData || []).map(d => ({
    ...d,
    date: format(parseISO(d.date), 'MM/dd'),
  }));

  if (loading) {
    return (
      <div className="space-y-4">
        {[1,2,3].map(i => <div key={i} className="shimmer h-64 rounded-2xl" />)}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-5xl mb-4">📊</p>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No data yet</h3>
        <p className="text-gray-500 text-sm">Start logging your health to see analytics here</p>
      </div>
    );
  }

  const radarData = [
    { subject: 'Steps',    A: Math.min(100, Math.round((data.steps?.avg / 10000) * 100)) },
    { subject: 'Sleep',    A: Math.min(100, Math.round((data.sleep?.avg / 8) * 100)) },
    { subject: 'Water',    A: Math.min(100, Math.round((data.water?.avg / 2500) * 100)) },
    { subject: 'Mood',     A: Math.min(100, Math.round((data.mood?.avg / 10) * 100)) },
    { subject: 'Activity', A: Math.min(100, Math.round((data.steps?.avg / 10000) * 100)) },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'steps',    label: 'Activity'  },
    { id: 'nutrition',label: 'Nutrition' },
    { id: 'sleep',    label: 'Sleep'     },
    { id: 'radar',    label: 'Health Map'},
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FiBarChart2 className="text-primary-500" /> Health Analytics
          </h1>
          <p className="text-sm text-gray-500">Your progress over time</p>
        </div>
        <div className="flex gap-2">
          {[7, 14, 30, 90].map(d => (
            <button key={d} onClick={() => setDays(d)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                days === d ? 'bg-primary-500 text-white' : 'btn-secondary'
              }`}>
              {d}d
            </button>
          ))}
        </div>
      </motion.div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <StatCard label="Avg Steps"    value={data.steps?.avg}    unit=""   color={COLORS.steps}    icon="👟" />
        <StatCard label="Avg Calories" value={data.calories?.avg} unit="kcal" color={COLORS.calories} icon="🔥" />
        <StatCard label="Avg Water"    value={data.water?.avg}    unit="ml" color={COLORS.water}    icon="💧" />
        <StatCard label="Avg Sleep"    value={data.sleep?.avg}    unit="h"  color={COLORS.sleep}    icon="😴" />
        <StatCard label="Avg HR"       value={data.heartRate?.avg}unit="bpm"color={COLORS.heartRate} icon="❤️" />
        <StatCard label="Weight Change"value={data.weight?.change}unit="kg" color={data.weight?.change <= 0 ? '#22c55e' : '#ef4444'} icon="⚖️" />
        <StatCard label="Avg Mood"     value={data.mood?.avg}     unit="/10"color={COLORS.mood}     icon="😊" />
      </div>

      {/* Chart Tabs */}
      <div className="flex gap-2 flex-wrap">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setChart(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              chart === t.id ? 'bg-primary-500 text-white' : 'btn-secondary'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Chart Area */}
      <motion.div key={chart} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="premium-card p-6">

        {chart === 'overview' && (
          <>
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <FiTrendingUp className="text-primary-500" /> Steps & Activity Overview
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="gSteps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.1)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area type="monotone" dataKey="steps" stroke="#22c55e" fill="url(#gSteps)" strokeWidth={2} name="Steps" />
              </AreaChart>
            </ResponsiveContainer>
          </>
        )}

        {chart === 'steps' && (
          <>
            <h3 className="font-semibold mb-4">Daily Steps</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.1)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="steps" fill="#22c55e" radius={[4,4,0,0]} name="Steps" />
              </BarChart>
            </ResponsiveContainer>
          </>
        )}

        {chart === 'nutrition' && (
          <>
            <h3 className="font-semibold mb-4">Calories & Water</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.1)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line type="monotone" dataKey="calories" stroke="#f97316" strokeWidth={2} dot={false} name="Calories" />
                <Line type="monotone" dataKey="water" stroke="#3b82f6" strokeWidth={2} dot={false} name="Water (ml)" />
              </LineChart>
            </ResponsiveContainer>
          </>
        )}

        {chart === 'sleep' && (
          <>
            <h3 className="font-semibold mb-4">Sleep Duration</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="gSleep" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.1)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 12]} tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="sleep" stroke="#8b5cf6" fill="url(#gSleep)" strokeWidth={2} name="Sleep (h)" />
              </AreaChart>
            </ResponsiveContainer>
          </>
        )}

        {chart === 'radar' && (
          <>
            <h3 className="font-semibold mb-4">Overall Health Map</h3>
            <ResponsiveContainer width="100%" height={350}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(128,128,128,0.2)" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar name="You" dataKey="A" stroke="#22c55e" fill="#22c55e" fillOpacity={0.3} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </>
        )}
      </motion.div>

      {/* Weight trend */}
      {chartData.some(d => d.weight) && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="premium-card p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">⚖️ Weight Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData.filter(d => d.weight)}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.1)" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="weight" stroke="#ec4899" strokeWidth={2} dot={{ r: 3 }} name="Weight (kg)" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  );
}
