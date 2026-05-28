/**
 * Profile — User settings, photo upload, physical stats
 */
import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../utils/api';
import toast from 'react-hot-toast';
import { FiCamera, FiSave, FiUser, FiCalendar, FiActivity, FiTarget } from 'react-icons/fi';

const activityLabels = {
  sedentary:   'Sedentary (little/no exercise)',
  light:       'Lightly active (1–3 days/week)',
  moderate:    'Moderately active (3–5 days/week)',
  active:      'Very active (6–7 days/week)',
  very_active: 'Extra active (physical job)',
};
const goalLabels = {
  lose_weight:       'Lose Weight',
  gain_muscle:       'Gain Muscle',
  maintain:          'Maintain Weight',
  improve_endurance: 'Improve Endurance',
  general_health:    'General Health',
};

export default function Profile() {
  const { user, updateUser } = useAuth();
  const fileRef = useRef();

  const [form, setForm] = useState({
    name: user?.name || '',
    profile: {
      dateOfBirth:   user?.profile?.dateOfBirth?.split('T')[0] || '',
      gender:        user?.profile?.gender        || '',
      height:        user?.profile?.height        || '',
      weight:        user?.profile?.weight        || '',
      bloodType:     user?.profile?.bloodType     || '',
      activityLevel: user?.profile?.activityLevel || 'moderate',
      fitnessGoal:   user?.profile?.fitnessGoal   || 'general_health',
    },
    dailyGoals: {
      steps:         user?.dailyGoals?.steps         || 10000,
      calories:      user?.dailyGoals?.calories      || 2000,
      water:         user?.dailyGoals?.water         || 2500,
      sleep:         user?.dailyGoals?.sleep         || 8,
      activeMinutes: user?.dailyGoals?.activeMinutes || 30,
    },
  });

  const [saving,    setSaving]    = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview,   setPreview]   = useState(user?.avatar?.url || '');
  const [tab,       setTab]       = useState('personal');

  const setField = (section, key, val) => {
    setForm(p => ({ ...p, [section]: { ...p[section], [key]: val } }));
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const res = await userAPI.uploadAvatar(file);
      updateUser({ avatar: res.data.avatar });
      toast.success('Profile photo updated!');
    } catch {
      toast.error('Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await userAPI.updateProfile({ name: form.name, profile: form.profile, dailyGoals: form.dailyGoals });
      updateUser(res.data.user);
      toast.success('Profile saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'personal', label: '👤 Personal'   },
    { id: 'physical', label: '⚕️ Physical'   },
    { id: 'goals',    label: '🎯 Daily Goals' },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="text-xl font-bold text-gray-900 dark:text-white">My Profile</motion.h1>

      {/* Avatar */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="premium-card p-6 flex items-center gap-5">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-gradient-health flex items-center justify-center text-3xl font-bold text-white overflow-hidden shadow-glow-green">
            {preview
              ? <img src={preview} alt="avatar" className="w-full h-full object-cover" />
              : user?.name?.[0]?.toUpperCase() || 'U'
            }
          </div>
          <button onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary-500 rounded-lg flex items-center justify-center text-white shadow-sm hover:bg-primary-600 transition-colors">
            {uploading
              ? <svg className="animate-spin w-3 h-3" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/></svg>
              : <FiCamera className="w-3 h-3" />
            }
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
        </div>
        <div>
          <p className="font-semibold text-lg text-gray-900 dark:text-white">{user?.name}</p>
          <p className="text-sm text-gray-500">{user?.email}</p>
          {user?.age && <p className="text-xs text-primary-500 mt-1">Age {user.age} · Level {user?.level}</p>}
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-2">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === t.id ? 'bg-primary-500 text-white' : 'btn-secondary'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      <motion.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="premium-card p-6 space-y-4">

        {tab === 'personal' && (
          <>
            <div>
              <label className="input-label">Full Name</label>
              <div className="relative">
                <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))}
                  className="input-field pl-10" />
              </div>
            </div>
            <div>
              <label className="input-label">Date of Birth</label>
              <div className="relative">
                <FiCalendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="date" value={form.profile.dateOfBirth}
                  onChange={e => setField('profile', 'dateOfBirth', e.target.value)}
                  className="input-field pl-10" />
              </div>
            </div>
            <div>
              <label className="input-label">Gender</label>
              <select value={form.profile.gender}
                onChange={e => setField('profile', 'gender', e.target.value)}
                className="input-field">
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other / Prefer not to say</option>
              </select>
            </div>
            <div>
              <label className="input-label">Blood Type</label>
              <select value={form.profile.bloodType}
                onChange={e => setField('profile', 'bloodType', e.target.value)}
                className="input-field">
                {['','A+','A-','B+','B-','AB+','AB-','O+','O-'].map(t => (
                  <option key={t} value={t}>{t || 'Select blood type'}</option>
                ))}
              </select>
            </div>
          </>
        )}

        {tab === 'physical' && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="input-label">Height (cm)</label>
                <input type="number" value={form.profile.height}
                  onChange={e => setField('profile', 'height', e.target.value)}
                  placeholder="175" className="input-field" />
              </div>
              <div>
                <label className="input-label">Weight (kg)</label>
                <input type="number" value={form.profile.weight}
                  onChange={e => setField('profile', 'weight', e.target.value)}
                  placeholder="70" className="input-field" />
              </div>
            </div>

            {form.profile.height && form.profile.weight && (
              <div className="p-4 rounded-xl bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800/30">
                <p className="text-sm text-primary-700 dark:text-primary-400">
                  Your BMI: <strong>{(form.profile.weight / Math.pow(form.profile.height/100, 2)).toFixed(1)}</strong>
                </p>
              </div>
            )}

            <div>
              <label className="input-label flex items-center gap-2">
                <FiActivity className="w-4 h-4" /> Activity Level
              </label>
              <select value={form.profile.activityLevel}
                onChange={e => setField('profile', 'activityLevel', e.target.value)}
                className="input-field">
                {Object.entries(activityLabels).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="input-label flex items-center gap-2">
                <FiTarget className="w-4 h-4" /> Fitness Goal
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.entries(goalLabels).map(([v, l]) => (
                  <label key={v}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      form.profile.fitnessGoal === v
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-primary-300'
                    }`}>
                    <input type="radio" name="fitnessGoal" value={v}
                      checked={form.profile.fitnessGoal === v}
                      onChange={e => setField('profile', 'fitnessGoal', e.target.value)}
                      className="accent-primary-500" />
                    <span className={`text-sm ${form.profile.fitnessGoal === v ? 'text-primary-700 dark:text-primary-400 font-medium' : 'text-gray-700 dark:text-gray-300'}`}>
                      {l}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'goals' && (
          <div className="space-y-5">
            {[
              { key: 'steps',         label: 'Daily Steps Goal',    unit: 'steps', min: 1000, max: 30000, step: 500 },
              { key: 'calories',      label: 'Calorie Goal',         unit: 'kcal',  min: 1000, max: 5000,  step: 100 },
              { key: 'water',         label: 'Water Intake Goal',   unit: 'ml',    min: 500,  max: 5000,  step: 250 },
              { key: 'sleep',         label: 'Sleep Goal',          unit: 'hours', min: 5,    max: 12,    step: 0.5 },
              { key: 'activeMinutes', label: 'Active Minutes Goal', unit: 'min',   min: 10,   max: 180,   step: 5 },
            ].map(g => (
              <div key={g.key}>
                <label className="input-label flex justify-between">
                  {g.label}
                  <span className="text-primary-500 font-semibold">
                    {form.dailyGoals[g.key]} {g.unit}
                  </span>
                </label>
                <input type="range" min={g.min} max={g.max} step={g.step}
                  value={form.dailyGoals[g.key]}
                  onChange={e => setField('dailyGoals', g.key, parseFloat(e.target.value))}
                  className="w-full accent-primary-500" />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>{g.min} {g.unit}</span>
                  <span>{g.max} {g.unit}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      <button onClick={handleSave} disabled={saving} className="btn-primary w-full">
        <FiSave className="w-4 h-4" />
        {saving ? 'Saving...' : 'Save Profile'}
      </button>
    </div>
  );
}
