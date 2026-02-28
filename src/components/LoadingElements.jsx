import { motion } from 'framer-motion';

export const TrackCardSkeleton = () => (
  <div className="glass-card p-4 animate-pulse">
    <div className="w-full aspect-square bg-dark-800 rounded-xl mb-4" />
    <div className="h-4 bg-dark-800 rounded w-3/4 mb-2" />
    <div className="h-3 bg-dark-800 rounded w-1/2" />
  </div>
);

export const TrackRowSkeleton = () => (
  <div className="flex items-center gap-4 p-3 rounded-xl animate-pulse">
    <div className="w-12 h-12 bg-dark-800 rounded-lg" />
    <div className="flex-1">
      <div className="h-4 bg-dark-800 rounded w-48 mb-2" />
      <div className="h-3 bg-dark-800 rounded w-32" />
    </div>
    <div className="h-3 bg-dark-800 rounded w-12" />
  </div>
);

export const PlaylistCardSkeleton = () => (
  <div className="glass-card p-4 animate-pulse">
    <div className="w-full aspect-square bg-dark-800 rounded-xl mb-4" />
    <div className="h-5 bg-dark-800 rounded w-3/4 mb-2" />
    <div className="h-3 bg-dark-800 rounded w-1/2" />
  </div>
);

export const SectionSkeleton = ({ count = 5 }) => (
  <div className="mb-10">
    <div className="h-7 bg-dark-800 rounded w-48 mb-6 animate-pulse" />
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {[...Array(count)].map((_, i) => (
        <TrackCardSkeleton key={i} />
      ))}
    </div>
  </div>
);

export const PageSkeleton = () => (
  <div className="p-6 lg:p-8 animate-fade-in">
    <div className="h-10 bg-dark-800 rounded w-64 mb-2 animate-pulse" />
    <div className="h-4 bg-dark-800 rounded w-48 mb-8 animate-pulse" />
    <SectionSkeleton />
    <SectionSkeleton count={4} />
  </div>
);

export const AnimatedContainer = ({ children, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
  >
    {children}
  </motion.div>
);

export const StaggerContainer = ({ children, staggerDelay = 0.1 }) => (
  <motion.div
    initial="hidden"
    animate="visible"
    variants={{
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: staggerDelay
        }
      }
    }}
  >
    {children}
  </motion.div>
);

export const StaggerItem = ({ children }) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 20 },
      visible: { opacity: 1, y: 0 }
    }}
  >
    {children}
  </motion.div>
);

// Music Playing Animation
export const MusicPlayingBars = ({ size = 'md' }) => {
  const heights = size === 'sm' ? 'h-3' : size === 'lg' ? 'h-6' : 'h-4';
  
  return (
    <div className={`flex items-end gap-0.5 ${heights}`}>
      <div className="w-1 bg-accent-500 rounded-full music-bar-1" style={{ height: '60%' }} />
      <div className="w-1 bg-accent-400 rounded-full music-bar-2" style={{ height: '100%' }} />
      <div className="w-1 bg-accent-500 rounded-full music-bar-3" style={{ height: '40%' }} />
      <div className="w-1 bg-accent-400 rounded-full music-bar-1" style={{ height: '80%', animationDelay: '0.2s' }} />
    </div>
  );
};

// Vinyl Record Animation
export const VinylRecord = ({ isPlaying = false, imageUrl }) => (
  <div className={`relative ${isPlaying ? 'animate-spin-slow' : ''}`}>
    <div className="w-full aspect-square rounded-full bg-gradient-to-br from-dark-800 to-dark-900 p-4">
      <div className="w-full h-full rounded-full overflow-hidden relative">
        {imageUrl && (
          <img src={imageUrl} alt="" className="w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-br from-black/20 to-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-dark-900 border-4 border-dark-700" />
      </div>
    </div>
    {/* Vinyl grooves effect */}
    <div className="absolute inset-0 rounded-full" 
         style={{ 
           background: 'repeating-radial-gradient(circle at center, transparent 0px, transparent 2px, rgba(255,255,255,0.02) 3px, transparent 4px)' 
         }} 
    />
  </div>
);

// Waveform Visualization
export const Waveform = ({ isAnimated = true }) => (
  <div className="flex items-end gap-px h-8">
    {[...Array(30)].map((_, i) => (
      <div
        key={i}
        className="flex-1 bg-gradient-to-t from-primary-500 to-accent-500 rounded-full"
        style={{
          height: `${20 + Math.random() * 80}%`,
          animation: isAnimated ? `visualize ${0.5 + Math.random() * 0.5}s ease-in-out infinite alternate` : 'none',
          animationDelay: `${i * 0.05}s`
        }}
      />
    ))}
  </div>
);

export default {
  TrackCardSkeleton,
  TrackRowSkeleton,
  PlaylistCardSkeleton,
  SectionSkeleton,
  PageSkeleton,
  AnimatedContainer,
  StaggerContainer,
  StaggerItem,
  MusicPlayingBars,
  VinylRecord,
  Waveform
};
