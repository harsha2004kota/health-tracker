/**
 * Goals — Daily and long-term goal tracking
 */
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { goalsAPI } from '../utils/api';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { FiPlus, FiTrash2, FiEdit2, FiCheckCircle, FiTarget } from 'react-icons/fi';
import toast from 'react-hot-toast';

const categoryEmoji = { fitness:'🏋️', nutrition:'🥗', sleep:'😴', mental:'🧠', weight:'⚖️', hydration:'💧', custom:'🎯' };

function GoalCard({ goal, onUpdate, onDelete }) {
  const pct = goal.percentage || 0;
  const color = pct >= 100 ? '#22c55e' : pct >= 50 ? '#f97316' : '#3b82f6';

  const handleProgress = async () => {
    const value = prompt(`Update progress for "${goal.title}"\nCurrent: ${goal.current?.value || 0}/${goal.target?.value} ${goal.target?.unit || ''}`);
    if (value === null) return;
    try {
      const res = await goalsAPI.updateProgress(goal._id, { value: parseFloat(value) });
      onUpdate(res.data.goal);
      if (res.data.achieved) toast.success('🎉 Goal achieved!');
      else toast.success('Progress updated!');
    } catch { toast.error('Failed to update'); }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={`premium-card p-5 relative ${goal.status === 'completed' ? 'ring-2 ring-primary-400' : ''}`}>

      {goal.status === 'completed' && (
        <div className="absolute top-3 right-3">
          <FiCheckCircle className="w-5 h-5 text-primary-500" />
        </div>
      )}

      <div className="flex items-start gap-4">
        {/* Progress Ring */}
        <div className="w-16 h-16 flex-shrink-0">
          <CircularProgressbar
            value={pct}
            text={`${pct}%`}
            styles={buildStyles({
              pathColor: color,
              textColor: color,
              trailColor: 'rgba(128,128,128,0.15)',
              textSize: '22px',
              pathTransitionDuration: 0.8,
            })} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2">
            <span className="text-xl">{categoryEmoji[goal.category] || '🎯'}</span>
            <div>
              <p className="font-semibold text-gray-900 dark:text-white text-sm">{goal.title}</p>
              <p className="text-xs text-gray-500 mt-0.5 capitalize">
                {goal.type} · {goal.category}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <span className="text-sm font-bold text-gray-900 dark:text-white">
              {goal.current?.value || 0}
            </span>
            <span className="text-xs text-gray-400">/ {goal.target?.value} {goal.target?.unit}</span>
            <span className={`badge ml-auto ${
              goal.status === 'completed' ? 'badge-green' :
              goal.status === 'paused'    ? 'badge-orange' :
              'badge-blue'
            }`}>{goal.status}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        {goal.status === 'active' && (
          <button onClick={handleProgress} className="btn-primary !py-1.5 !px-3 text-xs flex-1">
            Update Progress
          </button>
        )}
        <button onClick={() => onDelete(goal._id)}
          className="p-2 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
          <FiTrash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

function CreateGoalModal({ onClose, onCreate }) {
  const [form, setForm] = useState({
    title: '', description: '', category: 'fitness', type: 'daily',
    target: { value: '', unit: '' }, priority: 'medium', color: '#22c55e', icon: '🎯',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await goalsAPI.create(form);
      onCreate(res.data.goal);
      toast.success('Goal created!');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create goal');
    } finally { setLoading(false); }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        className="premium-card p-6 w-full max-w-md">
        <h3 className="font-bold text-gray-900 dark:text-white mb-5">Create New Goal</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="input-label">Goal Title</label>
            <input type="text" value={form.title} onChange={e => setForm(p=>({...p,title:e.target.value}))}
              placeholder="e.g. Walk 10,000 steps daily" required className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">Category</label>
              <select value={form.category} onChange={e=>setForm(p=>({...p,category:e.target.value}))} className="input-field">
                {Object.entries(categoryEmoji).map(([v,e]) => <option key={v} value={v}>{e} {v}</option>)}
              </select>
            </div>
            <div>
              <label className="input-label">Type</label>
              <select value={form.type} onChange={e=>setForm(p=>({...p,type:e.target.value}))} className="input-field">
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="one_time">One-time</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">Target Value</label>
              <input type="number" value={form.target.value} required min="0"
                onChange={e=>setForm(p=>({...p,target:{...p.target,value:e.target.value}}))}
                placeholder="10000" className="input-field" />
            </div>
            <div>
              <label className="input-label">Unit</label>
              <input type="text" value={form.target.unit}
                onChange={e=>setForm(p=>({...p,target:{...p.target,unit:e.target.value}}))}
                placeholder="steps, ml, hrs..." className="input-field" />
            </div>
          </div>
          <div>
            <label className="input-label">Priority</label>
            <div className="flex gap-2">
              {['low','medium','high'].map(p => (
                <button key={p} type="button"
                  onClick={() => setForm(f=>({...f,priority:p}))}
                  className={`flex-1 py-2 rounded-xl text-xs font-medium capitalize transition-all border ${
                    form.priority === p
                      ? p==='high' ? 'bg-red-500 text-white border-red-500'
                        : p==='medium' ? 'bg-orange-500 text-white border-orange-500'
                        : 'bg-blue-500 text-white border-blue-500'
                      : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                  }`}>{p}</button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Creating...' : 'Create Goal'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function Goals() {
  const [goals,   setGoals]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal,   setModal]   = useState(false);
  const [filter,  setFilter]  = useState('active');

  useEffect(() => {
    goalsAPI.getAll()
      .then(r => setGoals(r.data.goals))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = (goal) => setGoals(p => [goal, ...p]);
  const handleUpdate = (updated) => setGoals(p => p.map(g => g._id === updated._id ? updated : g));
  const handleDelete = async (id) => {
    try {
      await goalsAPI.delete(id);
      setGoals(p => p.filter(g => g._id !== id));
      toast.success('Goal deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const filtered = goals.filter(g => filter === 'all' || g.status === filter);
  const stats = {
    active:    goals.filter(g=>g.status==='active').length,
    completed: goals.filter(g=>g.status==='completed').length,
    total:     goals.length,
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FiTarget className="text-primary-500" /> Goals
          </h1>
          <p className="text-sm text-gray-500">Track your health milestones</p>
        </div>
        <button onClick={() => setModal(true)} className="btn-primary !py-2 text-sm">
          <FiPlus className="w-4 h-4" /> New Goal
        </button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Active',    value: stats.active,    color: 'text-blue-500',    icon: '🎯' },
          { label: 'Completed', value: stats.completed, color: 'text-primary-500', icon: '✅' },
          { label: 'Total',     value: stats.total,     color: 'text-gray-500',    icon: '📊' },
        ].map(s => (
          <div key={s.label} className="premium-card p-4 text-center">
            <span className="text-2xl">{s.icon}</span>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-400">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {['all','active','completed','paused'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${
              filter === f ? 'bg-primary-500 text-white' : 'btn-secondary'
            }`}>
            {f}
          </button>
        ))}
      </div>

      {/* Goals Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="shimmer h-44 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">🎯</p>
          <h3 className="font-semibold text-gray-900 dark:text-white">No goals yet</h3>
          <p className="text-sm text-gray-500 mt-1">Create a goal to start tracking your progress</p>
          <button onClick={() => setModal(true)} className="btn-primary mt-4 text-sm">
            <FiPlus className="w-4 h-4" /> Create your first goal
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          <AnimatePresence>
            {filtered.map(goal => (
              <GoalCard key={goal._id} goal={goal} onUpdate={handleUpdate} onDelete={handleDelete} />
            ))}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {modal && <CreateGoalModal onClose={() => setModal(false)} onCreate={handleCreate} />}
      </AnimatePresence>
    </div>
  );
}
