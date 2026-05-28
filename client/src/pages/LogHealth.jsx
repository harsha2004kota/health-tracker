/**
 * LogHealth — Daily health data entry form
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { healthAPI } from '../utils/api';
import toast from 'react-hot-toast';
import { FiSave, FiArrowLeft } from 'react-icons/fi';

const sections = [
  { id: 'vitals',   label: '⚕️ Vitals',      },
  { id: 'activity', label: '🏃 Activity',    },
  { id: 'nutrition',label: '🥗 Nutrition',   },
  { id: 'sleep',    label: '😴 Sleep',       },
  { id: 'mental',   label: '🧠 Mental',      },
];

export default function LogHealth() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState('vitals');

  const [form, setForm] = useState({
    weight: '', height: '',
    heartRate: { resting: '', average: '' },
    bloodPressure: { systolic: '', diastolic: '' },
    bloodOxygen: '',
    steps: '', distance: '', activeMinutes: '', caloriesBurned: '',
    nutrition: { caloriesConsumed: '', protein: '', carbs: '', fat: '' },
    waterIntake: '',
    sleep: { duration: '', bedtime: '', wakeTime: '', quality: '' },
    mood: '', stressLevel: '', energyLevel: '',
    notes: '',
  });

  const set = (path, val) => {
    const keys = path.split('.');
    setForm(prev => {
      const next = { ...prev };
      if (keys.length === 1) next[keys[0]] = val;
      else next[keys[0]] = { ...next[keys[0]], [keys[1]]: val };
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Strip empty strings to avoid validation errors
    const clean = JSON.parse(JSON.stringify(form), (k, v) => v === '' ? undefined : v);
    try {
      await healthAPI.log(clean);
      toast.success('Health data logged successfully! 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to log data');
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, name, type = 'number', placeholder, unit }) => (
    <div>
      <label className="input-label">{label} {unit && <span className="text-gray-400">({unit})</span>}</label>
      <input
        type={type} value={name.includes('.') ? form[name.split('.')[0]]?.[name.split('.')[1]] || '' : form[name] || ''}
        onChange={e => set(name, e.target.value)}
        placeholder={placeholder} step="any" min="0"
        className="input-field" />
    </div>
  );

  const RangeField = ({ label, name, min, max }) => {
    const val = form[name] || '';
    return (
      <div>
        <label className="input-label flex justify-between">
          {label}
          <span className="text-primary-500 font-semibold">{val || '--'}/10</span>
        </label>
        <input type="range" min={min || 1} max={max || 10} value={val}
          onChange={e => set(name, e.target.value)}
          className="w-full accent-primary-500" />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>Poor</span><span>Excellent</span>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="btn-ghost">
          <FiArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Log Today's Health</h1>
          <p className="text-sm text-gray-500">{new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' })}</p>
        </div>
      </motion.div>

      {/* Section Tabs */}
      <div className="flex gap-2 flex-wrap">
        {sections.map(s => (
          <button key={s.id} onClick={() => setActive(s.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              active === s.id
                ? 'bg-primary-500 text-white shadow-sm'
                : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-primary-300'
            }`}>
            {s.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="premium-card p-6 space-y-4">

          {active === 'vitals' && (
            <motion.div key="vitals" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Vitals</h3>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Weight" name="weight" unit="kg" placeholder="70" />
                <Field label="Height" name="height" unit="cm" placeholder="175" />
                <Field label="Resting Heart Rate" name="heartRate.resting" unit="bpm" placeholder="72" />
                <Field label="Blood Oxygen" name="bloodOxygen" unit="%" placeholder="98" />
                <Field label="Systolic BP" name="bloodPressure.systolic" unit="mmHg" placeholder="120" />
                <Field label="Diastolic BP" name="bloodPressure.diastolic" unit="mmHg" placeholder="80" />
              </div>
            </motion.div>
          )}

          {active === 'activity' && (
            <motion.div key="activity" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Activity</h3>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Steps" name="steps" unit="steps" placeholder="8000" />
                <Field label="Distance" name="distance" unit="km" placeholder="5.2" />
                <Field label="Active Minutes" name="activeMinutes" unit="min" placeholder="45" />
                <Field label="Calories Burned" name="caloriesBurned" unit="kcal" placeholder="350" />
              </div>
            </motion.div>
          )}

          {active === 'nutrition' && (
            <motion.div key="nutrition" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Nutrition</h3>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Calories Consumed" name="nutrition.caloriesConsumed" unit="kcal" placeholder="2000" />
                <Field label="Water Intake" name="waterIntake" unit="ml" placeholder="2500" />
                <Field label="Protein" name="nutrition.protein" unit="g" placeholder="120" />
                <Field label="Carbs" name="nutrition.carbs" unit="g" placeholder="250" />
                <Field label="Fat" name="nutrition.fat" unit="g" placeholder="65" />
                <Field label="Fiber" name="nutrition.fiber" unit="g" placeholder="25" />
              </div>
            </motion.div>
          )}

          {active === 'sleep' && (
            <motion.div key="sleep" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Sleep</h3>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Duration" name="sleep.duration" unit="hours" placeholder="8" />
                <Field label="Bedtime" name="sleep.bedtime" type="time" />
                <Field label="Wake Time" name="sleep.wakeTime" type="time" />
                <RangeField label="Sleep Quality" name="sleep.quality" />
              </div>
            </motion.div>
          )}

          {active === 'mental' && (
            <motion.div key="mental" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Mental Wellness</h3>
              <RangeField label="Mood" name="mood" />
              <RangeField label="Energy Level" name="energyLevel" />
              <RangeField label="Stress Level (lower is better)" name="stressLevel" />
              <div>
                <label className="input-label">Notes</label>
                <textarea value={form.notes} onChange={e => set('notes', e.target.value)}
                  rows={3} placeholder="How was your day? Any observations..."
                  className="input-field resize-none" />
              </div>
            </motion.div>
          )}
        </div>

        <div className="flex gap-3 mt-4">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            <FiSave className="w-4 h-4" />
            {loading ? 'Saving...' : 'Save Health Data'}
          </button>
        </div>
      </form>
    </div>
  );
}
