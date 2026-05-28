/**
 * Workout — Session logging + AI workout plan display
 */
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { workoutAPI, aiAPI } from '../utils/api';
import { FiPlus, FiTrash2, FiCalendar, FiClock, FiZap } from 'react-icons/fi';
import { GiMuscleUp } from 'react-icons/gi';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

const typeColors = {
  strength: 'bg-gradient-health text-white',
  cardio:   'bg-gradient-energy text-white',
  hiit:     'bg-gradient-danger text-white',
  yoga:     'bg-gradient-calm text-white',
  pilates:  'bg-gradient-calm text-white',
  crossfit: 'bg-gradient-danger text-white',
  sport:    'bg-gradient-health text-white',
  custom:   'bg-gray-500 text-white',
};

function WorkoutCard({ w, onDelete }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="premium-card p-5">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-semibold text-gray-900 dark:text-white">{w.name}</p>
          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
            <FiCalendar className="w-3 h-3" />
            {format(parseISO(w.date), 'MMM d, yyyy')}
          </p>
        </div>
        <span className={`badge capitalize ${typeColors[w.type] || typeColors.custom}`}>{w.type}</span>
      </div>

      <div className="flex gap-4 text-sm text-gray-500 mb-3">
        {w.totalDuration && (
          <span className="flex items-center gap-1">
            <FiClock className="w-3 h-3" /> {w.totalDuration} min
          </span>
        )}
        {w.totalCalories && (
          <span className="flex items-center gap-1">
            🔥 {w.totalCalories} kcal
          </span>
        )}
        {w.exercises?.length > 0 && (
          <span>{w.exercises.length} exercise{w.exercises.length !== 1 ? 's' : ''}</span>
        )}
      </div>

      {w.feeling && (
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs text-gray-400">Feeling:</span>
          <span className={`badge ${w.feeling === 'great' || w.feeling === 'good' ? 'badge-green' : w.feeling === 'terrible' || w.feeling === 'bad' ? 'badge-red' : 'badge-blue'}`}>
            {w.feeling}
          </span>
        </div>
      )}

      <button onClick={() => onDelete(w._id)}
        className="w-full py-1.5 rounded-lg text-xs text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
        <FiTrash2 className="w-3 h-3 inline mr-1" /> Delete
      </button>
    </motion.div>
  );
}

function LogWorkoutModal({ onClose, onCreate }) {
  const [form, setForm] = useState({
    name: '', type: 'strength', difficulty: 'intermediate',
    totalDuration: '', totalCalories: '', feeling: '', notes: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(false);

  const addExercise = () => setExercises(p => [...p, { name: '', sets: '', reps: '', weight: '', duration: '' }]);
  const setEx = (i, k, v) => setExercises(p => p.map((e, idx) => idx === i ? { ...e, [k]: v } : e));
  const removeEx = (i) => setExercises(p => p.filter((_, idx) => idx !== i));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form, exercises: exercises.filter(e => e.name) };
      const res = await workoutAPI.create(payload);
      onCreate(res.data.workout);
      toast.success('Workout logged! 💪');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to log workout');
    } finally { setLoading(false); }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-8 bg-black/50 backdrop-blur-sm overflow-y-auto"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        className="premium-card p-6 w-full max-w-lg mb-8">
        <h3 className="font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
          <GiMuscleUp className="text-primary-500" /> Log Workout
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="input-label">Workout Name</label>
            <input value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))}
              placeholder="e.g. Morning Chest Day" required className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">Type</label>
              <select value={form.type} onChange={e=>setForm(p=>({...p,type:e.target.value}))} className="input-field">
                {['strength','cardio','hiit','yoga','pilates','crossfit','sport','custom'].map(t => (
                  <option key={t} value={t} className="capitalize">{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="input-label">Date</label>
              <input type="date" value={form.date} onChange={e=>setForm(p=>({...p,date:e.target.value}))} className="input-field" />
            </div>
            <div>
              <label className="input-label">Duration (min)</label>
              <input type="number" value={form.totalDuration} onChange={e=>setForm(p=>({...p,totalDuration:e.target.value}))}
                placeholder="45" className="input-field" />
            </div>
            <div>
              <label className="input-label">Calories Burned</label>
              <input type="number" value={form.totalCalories} onChange={e=>setForm(p=>({...p,totalCalories:e.target.value}))}
                placeholder="300" className="input-field" />
            </div>
          </div>
          <div>
            <label className="input-label">How did it feel?</label>
            <div className="flex gap-2">
              {['terrible','bad','ok','good','great'].map(f => (
                <button key={f} type="button"
                  onClick={() => setForm(p=>({...p,feeling:f}))}
                  className={`flex-1 py-2 rounded-xl text-xs font-medium capitalize transition-all ${
                    form.feeling === f ? 'bg-primary-500 text-white' : 'btn-secondary'
                  }`}>{f}</button>
              ))}
            </div>
          </div>

          {/* Exercises */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="input-label mb-0">Exercises (optional)</label>
              <button type="button" onClick={addExercise}
                className="text-xs text-primary-500 font-medium hover:underline flex items-center gap-1">
                <FiPlus className="w-3 h-3" /> Add
              </button>
            </div>
            <div className="space-y-2">
              {exercises.map((ex, i) => (
                <div key={i} className="grid grid-cols-5 gap-1.5 bg-gray-50 dark:bg-gray-800 p-2 rounded-xl">
                  <input value={ex.name} onChange={e=>setEx(i,'name',e.target.value)}
                    placeholder="Exercise" className="input-field text-xs col-span-2 !py-1.5" />
                  <input value={ex.sets} onChange={e=>setEx(i,'sets',e.target.value)} type="number"
                    placeholder="Sets" className="input-field text-xs !py-1.5" />
                  <input value={ex.reps} onChange={e=>setEx(i,'reps',e.target.value)} type="number"
                    placeholder="Reps" className="input-field text-xs !py-1.5" />
                  <button type="button" onClick={() => removeEx(i)} className="text-red-400 hover:text-red-600 text-xs">✕</button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Saving...' : '💪 Log Workout'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function Workout() {
  const [workouts, setWorkouts] = useState([]);
  const [plan,     setPlan]     = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [modal,    setModal]    = useState(false);
  const [tab,      setTab]      = useState('history');

  useEffect(() => {
    Promise.allSettled([
      workoutAPI.getAll(),
      aiAPI.getWorkoutPlan(),
    ]).then(([wRes, pRes]) => {
      if (wRes.status === 'fulfilled') setWorkouts(wRes.value.data.workouts);
      if (pRes.status === 'fulfilled') setPlan(pRes.value.data.plan);
    }).finally(() => setLoading(false));
  }, []);

  const handleCreate = (w) => setWorkouts(p => [w, ...p]);
  const handleDelete = async (id) => {
    try {
      await workoutAPI.delete(id);
      setWorkouts(p => p.filter(w => w._id !== id));
      toast.success('Workout deleted');
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <GiMuscleUp className="text-primary-500 text-2xl" /> Workouts
          </h1>
          <p className="text-sm text-gray-500">{workouts.length} session{workouts.length !== 1 ? 's' : ''} logged</p>
        </div>
        <button onClick={() => setModal(true)} className="btn-primary !py-2 text-sm">
          <FiPlus className="w-4 h-4" /> Log Workout
        </button>
      </motion.div>

      <div className="flex gap-2">
        {['history','plan'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${
              tab === t ? 'bg-primary-500 text-white' : 'btn-secondary'
            }`}>
            {t === 'history' ? '📅 History' : '🤖 AI Plan'}
          </button>
        ))}
      </div>

      {tab === 'history' && (
        loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3].map(i => <div key={i} className="shimmer h-44 rounded-2xl" />)}
          </div>
        ) : workouts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">💪</p>
            <h3 className="font-semibold text-gray-900 dark:text-white">No workouts logged yet</h3>
            <p className="text-sm text-gray-500 mt-1">Log your first workout session to get started</p>
            <button onClick={() => setModal(true)} className="btn-primary mt-4 text-sm">Log your first workout</button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {workouts.map(w => <WorkoutCard key={w._id} w={w} onDelete={handleDelete} />)}
            </AnimatePresence>
          </div>
        )
      )}

      {tab === 'plan' && plan && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <div className="premium-card p-6">
            <div className="flex items-start gap-4 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-health flex items-center justify-center text-2xl">💪</div>
              <div>
                <h2 className="font-bold text-gray-900 dark:text-white text-lg">{plan.title}</h2>
                <p className="text-sm text-gray-500">{plan.description}</p>
                <p className="text-xs text-primary-500 font-medium mt-1">📅 {plan.weekly}</p>
              </div>
            </div>
            <div className="space-y-3">
              {plan.days?.map((d, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                  <span className="text-xs font-bold text-primary-500 w-24 flex-shrink-0 pt-0.5">{d.day}</span>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{d.workout}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{d.details}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      <AnimatePresence>
        {modal && <LogWorkoutModal onClose={() => setModal(false)} onCreate={handleCreate} />}
      </AnimatePresence>
    </div>
  );
}
