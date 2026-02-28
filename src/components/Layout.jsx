import { Outlet } from 'react-router-dom';
import { Sun, Moon, Sparkles } from 'lucide-react';
import Sidebar from './Sidebar';
import BottomPlayer from './BottomPlayer';
import AudioPlayer from './AudioPlayer';
import { useThemeStore } from '../stores/themeStore';
import useKeyboardShortcuts from '../hooks/useKeyboardShortcuts';

const Layout = () => {
  const { theme, cycleTheme } = useThemeStore();
  
  // Enable keyboard shortcuts
  useKeyboardShortcuts();

  const getThemeIcon = () => {
    switch (theme) {
      case 'dark': return <Moon className="w-5 h-5" />;
      case 'light': return <Sun className="w-5 h-5" />;
      case 'glass': return <Sparkles className="w-5 h-5" />;
      default: return <Moon className="w-5 h-5" />;
    }
  };

  return (
    <div className="app-layout">
      {/* Fixed Sidebar */}
      <Sidebar />
      
      {/* Main Scrollable Content */}
      <main className="main-content">
        {/* Theme Toggle */}
        <div className="absolute top-4 right-4 z-40">
          <button
            onClick={cycleTheme}
            className="p-2.5 rounded-xl glass hover:scale-105 transition-all duration-200
                     text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))]
                     shadow-lg"
            title={`Theme: ${theme}`}
          >
            {getThemeIcon()}
          </button>
        </div>
        
        {/* Page Content */}
        <div className="px-6 py-6 pb-8">
          <Outlet />
        </div>
      </main>
      
      {/* Fixed Bottom Player */}
      <BottomPlayer />
      <AudioPlayer />
    </div>
  );
};

export default Layout;
