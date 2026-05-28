/**
 * Layout — Sidebar + Topbar shell for all authenticated pages
 */
import { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  FiHome, FiActivity, FiTarget, FiBriefcase, FiUser,
  FiBarChart2, FiZap, FiDroplet, FiSun, FiMoon, FiMonitor,
  FiMenu, FiX, FiBell, FiPlus, FiLogOut,
} from 'react-icons/fi';
import { GiMuscleUp } from 'react-icons/gi';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { path: '/dashboard',  icon: FiHome,      label: 'Dashboard'     },
  { path: '/log',        icon: FiPlus,      label: 'Log Health'    },
  { path: '/analytics',  icon: FiBarChart2, label: 'Analytics'     },
  { path: '/goals',      icon: FiTarget,    label: 'Goals'         },
  { path: '/workout',    icon: GiMuscleUp,  label: 'Workouts'      },
  { path: '/diet',       icon: FiDroplet,   label: 'Diet'          },
  { path: '/ai',         icon: FiZap,       label: 'AI Insights'   },
  { path: '/bmi',        icon: FiActivity,  label: 'BMI Calculator'},
  { path: '/profile',    icon: FiUser,      label: 'Profile'       },
];

const themeOptions = [
  { value: 'light',  icon: FiSun,     label: 'Light'  },
  { value: 'dark',   icon: FiMoon,    label: 'Dark'   },
  { value: 'system', icon: FiMonitor, label: 'System' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const location = useLocation();
  const [sidebarOpen,  setSidebarOpen]  = useState(false);
  const [notifications, setNotifications] = useState(3);

  // Close sidebar on route change (mobile)
  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100 dark:border-gray-800">
        <div className="w-9 h-9 rounded-xl bg-gradient-health flex items-center justify-center shadow-glow-green">
          <span className="text-lg">💚</span>
        </div>
        <div>
          <h1 className="font-bold text-gray-900 dark:text-white text-lg leading-none">VitaAI</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">Health Tracker</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ path, icon: Icon, label }) => (
          <NavLink key={path} to={path}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }>
            <Icon className="w-4 h-4 flex-shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Theme switcher */}
      <div className="px-3 py-3 border-t border-gray-100 dark:border-gray-800">
        <p className="text-xs font-medium text-gray-400 px-4 mb-2">Appearance</p>
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
          {themeOptions.map(({ value, icon: Icon, label }) => (
            <button key={value}
              onClick={() => setTheme(value)}
              className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-medium transition-all
                ${theme === value
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}>
              <Icon className="w-3 h-3" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* User info */}
      <div className="px-4 py-4 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-health flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {user?.avatar?.url
              ? <img src={user.avatar.url} alt="avatar" className="w-9 h-9 rounded-xl object-cover" />
              : user?.name?.[0]?.toUpperCase() || 'U'
            }
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
          </div>
          <button onClick={logout}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
            title="Logout">
            <FiLogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 shadow-sm flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={() => setSidebarOpen(false)} />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-72 bg-white dark:bg-gray-900 shadow-2xl lg:hidden flex flex-col">
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 lg:px-6 py-3 flex items-center justify-between flex-shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <FiMenu className="w-5 h-5" />
            </button>
            {/* Page title derived from path */}
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              {navItems.find(n => n.path === location.pathname)?.label || 'VitaAI'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {/* Notification bell */}
            <button className="relative p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <FiBell className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              {notifications > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white dark:ring-gray-900" />
              )}
            </button>

            {/* Log Today CTA */}
            <NavLink to="/log"
              className="hidden sm:flex btn-primary !py-2 !px-4 text-sm">
              <FiPlus className="w-4 h-4" />
              Log Today
            </NavLink>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}>
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
