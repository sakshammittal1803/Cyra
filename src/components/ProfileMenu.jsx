import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Moon, Sun, LogOut, Settings, Calendar, Heart, ChevronRight } from 'lucide-react';
import { useUser } from '../context/UserContext';

const ProfileMenu = () => {
  const navigate = useNavigate();
  const { user, logout } = useUser();
  const [isOpen, setIsOpen] = useState(false);
  // Initialize isDark from localStorage immediately to prevent flash
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });
  const menuRef = useRef(null);

  // Initialize: Check localStorage for saved preference
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    setIsDark(savedDarkMode);
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    console.log('🔄 ProfileMenu: Initialized dark mode from localStorage:', savedDarkMode);
  }, []); // Only run once on mount

  // Apply dark mode when isDark changes
  useEffect(() => {
    console.log('🎨 ProfileMenu: Theme changing to:', isDark ? 'DARK' : 'LIGHT');
    console.log('📋 ProfileMenu: Before change - HTML classes:', document.documentElement.className);
    
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('darkMode', 'true');
      console.log('✅ ProfileMenu: Dark mode enabled');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('darkMode', 'false');
      console.log('✅ ProfileMenu: Light mode enabled');
    }
    
    console.log('📋 ProfileMenu: After change - HTML classes:', document.documentElement.className);
    console.log('💾 ProfileMenu: localStorage darkMode:', localStorage.getItem('darkMode'));
  }, [isDark]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Get user initials for avatar
  const getInitials = () => {
    if (user.name) {
      const names = user.name.split(' ');
      if (names.length >= 2) {
        return `${names[0][0]}${names[1][0]}`.toUpperCase();
      }
      return names[0][0].toUpperCase();
    }
    return 'U';
  };

  return (
    <div className="relative" ref={menuRef}>
      {/* Profile Button - Circular Avatar Only */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-10 h-10 bg-gradient-to-br from-cyra-ovulation to-cyra-luteal rounded-full flex items-center justify-center text-white text-sm font-bold shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200 border-2 border-white dark:border-slate-700"
        title={user.name || 'Profile Menu'}
      >
        {getInitials()}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50">
          {/* User Info Section */}
          <div className="p-4 bg-gradient-to-br from-cyra-ovulation/10 to-cyra-luteal/10 dark:from-cyra-ovulation/20 dark:to-cyra-luteal/20 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-cyra-ovulation to-cyra-luteal rounded-full flex items-center justify-center text-white text-lg font-bold">
                {getInitials()}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                  {user.name || 'User'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                  {user.email || 'No email'}
                </p>
              </div>
            </div>
            
            {/* User Stats */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="bg-white/50 dark:bg-slate-700/50 rounded-lg p-2 text-center">
                <p className="text-xs text-slate-600 dark:text-slate-400">Cycle Day</p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {user.lastPeriodStart ? 'Active' : 'Not Set'}
                </p>
              </div>
              <div className="bg-white/50 dark:bg-slate-700/50 rounded-lg p-2 text-center">
                <p className="text-xs text-slate-600 dark:text-slate-400">Cycle</p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {user.cycleLength}d
                </p>
              </div>
              <div className="bg-white/50 dark:bg-slate-700/50 rounded-lg p-2 text-center">
                <p className="text-xs text-slate-600 dark:text-slate-400">Period</p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {user.periodLength}d
                </p>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="p-2">
            {/* Dark Mode Toggle */}
            <div
              onClick={() => {
                console.log('🖱️ Toggle clicked! Current isDark:', isDark, '→ New:', !isDark);
                setIsDark(!isDark);
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer group"
            >
              <div className="flex items-center space-x-3">
                {isDark ? (
                  // Dark mode is ON - show sun icon (to switch to light)
                  <Sun className="w-5 h-5 text-slate-600 dark:text-slate-400 group-hover:text-yellow-500 transition-colors" />
                ) : (
                  // Dark mode is OFF - show moon icon (to switch to dark)
                  <Moon className="w-5 h-5 text-slate-600 dark:text-slate-400 group-hover:text-indigo-500 transition-colors" />
                )}
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {isDark ? 'Switch to Light' : 'Switch to Dark'}
                </span>
              </div>
              {/* Toggle Switch */}
              <div className={`w-12 h-6 rounded-full transition-all duration-300 ease-in-out ${isDark ? 'bg-indigo-600' : 'bg-slate-300'} relative shadow-inner`}>
                <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ease-in-out ${isDark ? 'translate-x-6' : 'translate-x-0'}`}></div>
              </div>
            </div>

            {/* Divider */}
            <div className="my-2 border-t border-slate-200 dark:border-slate-700"></div>

            {/* Calendar */}
            <button
              onClick={() => {
                navigate('/calendar');
                setIsOpen(false);
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group"
            >
              <div className="flex items-center space-x-3">
                <Calendar className="w-5 h-5 text-slate-600 dark:text-slate-400 group-hover:text-cyra-ovulation" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  My Calendar
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            {/* Partner */}
            <button
              onClick={() => {
                navigate('/partner');
                setIsOpen(false);
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group"
            >
              <div className="flex items-center space-x-3">
                <Heart className="w-5 h-5 text-slate-600 dark:text-slate-400 group-hover:text-red-500" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Partner Connection
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            {/* Settings */}
            <button
              onClick={() => {
                navigate('/onboarding');
                setIsOpen(false);
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group"
            >
              <div className="flex items-center space-x-3">
                <Settings className="w-5 h-5 text-slate-600 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Update Profile
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            {/* Divider */}
            <div className="my-2 border-t border-slate-200 dark:border-slate-700"></div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors group"
            >
              <LogOut className="w-5 h-5 text-slate-600 dark:text-slate-400 group-hover:text-red-500" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200 group-hover:text-red-500">
                Logout
              </span>
            </button>
          </div>

          {/* Footer */}
          <div className="p-3 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700">
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
              Cyra v1.0 • Made with 💕
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileMenu;
