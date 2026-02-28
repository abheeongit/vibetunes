import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Sun, Moon, Sparkles, Settings as SettingsIcon, 
  Bell, Shield, User, Volume2, Monitor, Check,
  Palette, Music, Globe
} from 'lucide-react';
import { useThemeStore } from '../stores/themeStore';

const themes = [
  { 
    id: 'dark', 
    name: 'Dark', 
    icon: Moon, 
    description: 'Perfect for night sessions',
    colors: ['#0a0a0f', '#1a1a2e', '#d946ef']
  },
  { 
    id: 'light', 
    name: 'Light', 
    icon: Sun, 
    description: 'Clean and minimal',
    colors: ['#fafafc', '#f5f5f8', '#a832c8']
  },
  { 
    id: 'glass', 
    name: 'Glassmorphic', 
    icon: Sparkles, 
    description: 'Frosted glass aesthetic',
    colors: ['rgba(255,255,255,0.3)', '#c850dc', '#50b4ff']
  }
];

const settingsSections = [
  { id: 'appearance', name: 'Appearance', icon: Palette },
  { id: 'account', name: 'Account', icon: User },
  { id: 'audio', name: 'Audio Quality', icon: Volume2 },
  { id: 'notifications', name: 'Notifications', icon: Bell },
  { id: 'privacy', name: 'Privacy', icon: Shield },
];

export default function Settings() {
  const { theme, setTheme } = useThemeStore();
  const [activeSection, setActiveSection] = useState('appearance');

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen p-8">
      {/* Header */}
      <motion.div 
        className="mb-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-4 mb-2">
          <div className="p-3 rounded-xl bg-gradient-to-br from-fuchsia-500 to-cyan-500">
            <SettingsIcon className="w-6 h-6 text-white" />
          </div>
          <h1 className="page-title">Settings</h1>
        </div>
        <p className="text-[rgb(var(--text-secondary))]">
          Customize your VibeTunes experience
        </p>
      </motion.div>

      <div className="flex gap-8">
        {/* Sidebar Navigation */}
        <motion.div 
          className="w-64 flex-shrink-0"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="glass-card p-4 sticky top-8">
            <nav className="space-y-2">
              {settingsSections.map((section) => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                      activeSection === section.id
                        ? 'bg-gradient-to-r from-fuchsia-500/20 to-transparent text-[rgb(var(--text-primary))]'
                        : 'text-[rgb(var(--text-secondary))] hover:bg-[rgba(var(--text-primary),0.05)]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{section.name}</span>
                    {activeSection === section.id && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="ml-auto w-1.5 h-1.5 rounded-full bg-fuchsia-500"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </motion.div>

        {/* Main Content */}
        <motion.div 
          className="flex-1 max-w-3xl"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {activeSection === 'appearance' && (
            <>
              {/* Theme Selection */}
              <motion.section variants={itemVariants} className="mb-10">
                <h2 className="text-xl font-bold text-[rgb(var(--text-primary))] mb-6 flex items-center gap-3">
                  <Palette className="w-5 h-5 text-fuchsia-500" />
                  Theme
                </h2>
                <div className="grid grid-cols-3 gap-4">
                  {themes.map((t) => {
                    const Icon = t.icon;
                    const isActive = theme === t.id;
                    return (
                      <motion.button
                        key={t.id}
                        onClick={() => setTheme(t.id)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`relative glass-card p-6 text-left transition-all duration-300 group ${
                          isActive ? 'ring-2 ring-fuchsia-500 ring-offset-2 ring-offset-transparent' : ''
                        }`}
                      >
                        {/* Preview Colors */}
                        <div className="flex gap-2 mb-4">
                          {t.colors.map((color, i) => (
                            <div
                              key={i}
                              className="w-6 h-6 rounded-full shadow-lg"
                              style={{ background: color }}
                            />
                          ))}
                        </div>
                        
                        {/* Icon & Name */}
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`p-2 rounded-lg transition-all ${
                            isActive 
                              ? 'bg-gradient-to-br from-fuchsia-500 to-cyan-500 text-white' 
                              : 'bg-[rgba(var(--text-primary),0.05)] text-[rgb(var(--text-secondary))]'
                          }`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="font-semibold text-[rgb(var(--text-primary))]">
                            {t.name}
                          </span>
                        </div>
                        
                        <p className="text-sm text-[rgb(var(--text-muted))]">
                          {t.description}
                        </p>
                        
                        {/* Active Check */}
                        {isActive && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute top-3 right-3 w-6 h-6 rounded-full bg-gradient-to-br from-fuchsia-500 to-cyan-500 flex items-center justify-center"
                          >
                            <Check className="w-4 h-4 text-white" />
                          </motion.div>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.section>

              {/* Display Options */}
              <motion.section variants={itemVariants} className="mb-10">
                <h2 className="text-xl font-bold text-[rgb(var(--text-primary))] mb-6 flex items-center gap-3">
                  <Monitor className="w-5 h-5 text-cyan-500" />
                  Display
                </h2>
                <div className="glass-card p-6 space-y-6">
                  <ToggleSetting 
                    title="Show Album Art Animations"
                    description="Enable animated album art and visual effects"
                    defaultChecked={true}
                  />
                  <ToggleSetting 
                    title="Reduce Motion"
                    description="Minimize animations for accessibility"
                    defaultChecked={false}
                  />
                  <ToggleSetting 
                    title="Show Now Playing Overlay"
                    description="Display track info when songs change"
                    defaultChecked={true}
                  />
                </div>
              </motion.section>
            </>
          )}

          {activeSection === 'account' && (
            <motion.section variants={itemVariants}>
              <h2 className="text-xl font-bold text-[rgb(var(--text-primary))] mb-6 flex items-center gap-3">
                <User className="w-5 h-5 text-fuchsia-500" />
                Account Settings
              </h2>
              <div className="glass-card p-6 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-[rgb(var(--text-secondary))] mb-2">
                    Display Name
                  </label>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="Your display name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[rgb(var(--text-secondary))] mb-2">
                    Email
                  </label>
                  <input 
                    type="email" 
                    className="input-field" 
                    placeholder="your@email.com"
                  />
                </div>
                <button className="btn-primary">
                  Save Changes
                </button>
              </div>
            </motion.section>
          )}

          {activeSection === 'audio' && (
            <motion.section variants={itemVariants}>
              <h2 className="text-xl font-bold text-[rgb(var(--text-primary))] mb-6 flex items-center gap-3">
                <Music className="w-5 h-5 text-cyan-500" />
                Audio Quality
              </h2>
              <div className="glass-card p-6 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-[rgb(var(--text-secondary))] mb-4">
                    Streaming Quality
                  </label>
                  <div className="space-y-3">
                    {['Low (96 kbps)', 'Normal (160 kbps)', 'High (320 kbps)'].map((quality, i) => (
                      <label key={quality} className="flex items-center gap-3 cursor-pointer">
                        <input 
                          type="radio" 
                          name="quality" 
                          defaultChecked={i === 1}
                          className="w-4 h-4 accent-fuchsia-500"
                        />
                        <span className="text-[rgb(var(--text-primary))]">{quality}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <ToggleSetting 
                  title="Normalize Volume"
                  description="Keep volume consistent across all tracks"
                  defaultChecked={true}
                />
                <ToggleSetting 
                  title="Crossfade"
                  description="Smooth transition between tracks"
                  defaultChecked={false}
                />
              </div>
            </motion.section>
          )}

          {activeSection === 'notifications' && (
            <motion.section variants={itemVariants}>
              <h2 className="text-xl font-bold text-[rgb(var(--text-primary))] mb-6 flex items-center gap-3">
                <Bell className="w-5 h-5 text-fuchsia-500" />
                Notifications
              </h2>
              <div className="glass-card p-6 space-y-6">
                <ToggleSetting 
                  title="New Releases"
                  description="Get notified about new music from artists you follow"
                  defaultChecked={true}
                />
                <ToggleSetting 
                  title="Playlist Updates"
                  description="Updates to playlists you follow"
                  defaultChecked={true}
                />
                <ToggleSetting 
                  title="Recommendations"
                  description="Personalized music suggestions"
                  defaultChecked={false}
                />
              </div>
            </motion.section>
          )}

          {activeSection === 'privacy' && (
            <motion.section variants={itemVariants}>
              <h2 className="text-xl font-bold text-[rgb(var(--text-primary))] mb-6 flex items-center gap-3">
                <Shield className="w-5 h-5 text-cyan-500" />
                Privacy
              </h2>
              <div className="glass-card p-6 space-y-6">
                <ToggleSetting 
                  title="Private Listening"
                  description="Hide your listening activity from others"
                  defaultChecked={false}
                />
                <ToggleSetting 
                  title="Show Recently Played"
                  description="Display recently played tracks on your profile"
                  defaultChecked={true}
                />
                <div className="pt-4 border-t border-[rgba(var(--border-color))]">
                  <button className="text-red-400 hover:text-red-300 transition-colors font-medium">
                    Delete Listening History
                  </button>
                </div>
              </div>
            </motion.section>
          )}
        </motion.div>
      </div>
    </div>
  );
}

// Toggle Setting Component
function ToggleSetting({ title, description, defaultChecked }) {
  const [enabled, setEnabled] = useState(defaultChecked);
  
  return (
    <div className="flex items-center justify-between">
      <div>
        <h3 className="font-medium text-[rgb(var(--text-primary))]">{title}</h3>
        <p className="text-sm text-[rgb(var(--text-muted))]">{description}</p>
      </div>
      <button
        onClick={() => setEnabled(!enabled)}
        className={`relative w-12 h-7 rounded-full transition-all duration-300 ${
          enabled 
            ? 'bg-gradient-to-r from-fuchsia-500 to-cyan-500' 
            : 'bg-[rgba(var(--text-muted),0.3)]'
        }`}
      >
        <motion.div
          className="absolute top-1 w-5 h-5 rounded-full bg-white shadow-md"
          animate={{ left: enabled ? '26px' : '4px' }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );
}
