/**
 * BMI Calculator — Interactive with health status prediction
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { aiAPI } from '../utils/api';

const ranges = [
  { label: 'Underweight', range: '< 18.5', color: '#3b82f6', bg: 'bg-blue-50 dark:bg-blue-900/20' },
  { label: 'Normal',      range: '18.5–24.9', color: '#22c55e', bg: 'bg-green-50 dark:bg-green-900/20' },
  { label: 'Overweight',  range: '25–29.9', color: '#f97316', bg: 'bg-orange-50 dark:bg-orange-900/20' },
  { label: 'Obese I',     range: '30–34.9', color: '#ef4444', bg: 'bg-red-50 dark:bg-red-900/20' },
  { label: 'Obese II',    range: '35–39.9', color: '#dc2626', bg: 'bg-red-50 dark:bg-red-900/20' },
  { label: 'Obese III',   range: '≥ 40',   color: '#991b1b', bg: 'bg-red-50 dark:bg-red-900/20' },
];

export default function BMIPage() {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [unit, setUnit] = useState('metric');

  const calculate = async () => {
    let w = parseFloat(weight), h = parseFloat(height);
    if (!w || !h) return;
    if (unit === 'imperial') {
      w = w * 0.453592;        // lbs → kg
      h = h * 2.54;            // inches → cm
    }
    setLoading(true);
    try {
      const res = await aiAPI.getBMI(w, h);
      setResult(res.data.bmi);
    } catch {
      // Fallback: calculate locally
      const bmi = parseFloat((w / Math.pow(h / 100, 2)).toFixed(1));
      const status = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
      const color  = bmi < 18.5 ? '#3b82f6' : bmi < 25 ? '#22c55e' : bmi < 30 ? '#f97316' : '#ef4444';
      setResult({ value: bmi, status, color, risk: bmi < 25 ? 'Low' : 'Moderate',
        idealWeight: { min: parseFloat((18.5*Math.pow(h/100,2)).toFixed(1)), max: parseFloat((24.9*Math.pow(h/100,2)).toFixed(1)) }
      });
    } finally {
      setLoading(false);
    }
  };

  // Gauge needle position (BMI scale 10–50)
  const needleAngle = result ? Math.min(180, Math.max(0, ((result.value - 10) / 40) * 180)) : 0;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">BMI Calculator</h1>
        <p className="text-sm text-gray-500">Body Mass Index with AI health status prediction</p>
      </motion.div>

      {/* Calculator */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="premium-card p-6">

        {/* Units */}
        <div className="flex gap-2 mb-5">
          {['metric', 'imperial'].map(u => (
            <button key={u} onClick={() => { setUnit(u); setResult(null); setWeight(''); setHeight(''); }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${
                unit === u ? 'bg-primary-500 text-white' : 'btn-secondary'
              }`}>
              {u} {u === 'metric' ? '(kg/cm)' : '(lbs/in)'}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-5">
          <div>
            <label className="input-label">Weight ({unit === 'metric' ? 'kg' : 'lbs'})</label>
            <input type="number" value={weight} onChange={e => setWeight(e.target.value)}
              placeholder={unit === 'metric' ? '70' : '154'} step="0.1" min="0"
              className="input-field" />
          </div>
          <div>
            <label className="input-label">Height ({unit === 'metric' ? 'cm' : 'inches'})</label>
            <input type="number" value={height} onChange={e => setHeight(e.target.value)}
              placeholder={unit === 'metric' ? '175' : '69'} step="0.1" min="0"
              className="input-field" />
          </div>
        </div>

        <button onClick={calculate} disabled={loading || !weight || !height}
          className="btn-primary w-full">
          {loading ? 'Calculating...' : 'Calculate BMI'}
        </button>
      </motion.div>

      {/* Result */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="premium-card p-6 text-center">

            {/* Gauge */}
            <div className="relative mx-auto mb-4" style={{ width: 220, height: 120 }}>
              <svg viewBox="0 0 220 120" className="w-full">
                {/* Background arc */}
                <path d="M 20 110 A 90 90 0 0 1 200 110" fill="none" stroke="#e5e7eb" strokeWidth="18" strokeLinecap="round" />
                {/* Color segments */}
                {[
                  { color:'#3b82f6', d:'M 20 110 A 90 90 0 0 1 42 46' },
                  { color:'#22c55e', d:'M 42 46 A 90 90 0 0 1 121 20' },
                  { color:'#f97316', d:'M 121 20 A 90 90 0 0 1 178 46' },
                  { color:'#ef4444', d:'M 178 46 A 90 90 0 0 1 200 110' },
                ].map((s, i) => (
                  <path key={i} d={s.d} fill="none" stroke={s.color} strokeWidth="18" strokeLinecap="round" opacity="0.3" />
                ))}
                {/* Needle */}
                <motion.line
                  x1="110" y1="110" x2="110" y2="30"
                  stroke={result.color} strokeWidth="3" strokeLinecap="round"
                  animate={{ rotate: needleAngle - 90 }}
                  initial={{ rotate: -90 }}
                  style={{ transformOrigin: '110px 110px' }}
                  transition={{ type: 'spring', damping: 10 }} />
                <circle cx="110" cy="110" r="5" fill={result.color} />
              </svg>
              <div className="absolute bottom-0 left-0 right-0">
                <p className="text-4xl font-black" style={{ color: result.color }}>{result.value}</p>
              </div>
            </div>

            <h2 className="text-xl font-bold mb-2" style={{ color: result.color }}>{result.status}</h2>
            <div className="flex justify-center gap-4 text-sm mb-4">
              <span className="text-gray-500">Health Risk: <strong style={{ color: result.color }}>{result.risk}</strong></span>
            </div>

            {/* Ideal weight */}
            {result.idealWeight && (
              <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 text-sm">
                <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Ideal Weight Range</p>
                <p className="text-2xl font-bold text-primary-500">
                  {result.idealWeight.min} – {result.idealWeight.max} kg
                </p>
                {result.weightToLose > 0 && (
                  <p className="text-orange-500 font-medium mt-2">
                    Lose {result.weightToLose} kg to reach healthy range
                  </p>
                )}
                {result.weightToGain > 0 && (
                  <p className="text-blue-500 font-medium mt-2">
                    Gain {result.weightToGain} kg to reach healthy range
                  </p>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reference Table */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="premium-card p-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">BMI Reference Chart</h3>
        <div className="space-y-2">
          {ranges.map(r => (
            <div key={r.label}
              className={`flex items-center justify-between p-3 rounded-xl ${
                result?.status === r.label ? r.bg + ' ring-2' : 'bg-gray-50 dark:bg-gray-800/50'
              }`}
              style={result?.status === r.label ? { ringColor: r.color } : {}}>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full" style={{ background: r.color }} />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{r.label}</span>
              </div>
              <span className="text-sm text-gray-500 font-mono">{r.range}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-4">
          BMI is a screening tool, not a diagnostic measure. Consult a healthcare provider for a full assessment.
        </p>
      </motion.div>
    </div>
  );
}
