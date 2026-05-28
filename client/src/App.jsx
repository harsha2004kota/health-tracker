/**
 * App.jsx — Root router with protected routes
 */
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';

// Pages
import Login      from './pages/Login';
import Register   from './pages/Register';
import Dashboard  from './pages/Dashboard';
import Profile    from './pages/Profile';
import Analytics  from './pages/Analytics';
import Workout    from './pages/Workout';
import Diet       from './pages/Diet';
import Goals      from './pages/Goals';
import AIInsights from './pages/AIInsights';
import BMIPage    from './pages/BMIPage';
import LogHealth  from './pages/LogHealth';

// ── Protected route wrapper ───────────────────────────────
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-health flex items-center justify-center animate-float">
            <span className="text-3xl">💚</span>
          </div>
          <div className="flex gap-1">
            {[0,1,2].map(i => (
              <div key={i} className="w-2 h-2 rounded-full bg-primary-500 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Loading VitaAI...</p>
        </div>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
};

// ── Public route (redirect if already logged in) ──────────
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
};

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={<PublicRoute><Login    /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      {/* Protected */}
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard"  element={<Dashboard  />} />
        <Route path="profile"    element={<Profile    />} />
        <Route path="analytics"  element={<Analytics  />} />
        <Route path="workout"    element={<Workout    />} />
        <Route path="diet"       element={<Diet       />} />
        <Route path="goals"      element={<Goals      />} />
        <Route path="ai"         element={<AIInsights />} />
        <Route path="bmi"        element={<BMIPage    />} />
        <Route path="log"        element={<LogHealth  />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
