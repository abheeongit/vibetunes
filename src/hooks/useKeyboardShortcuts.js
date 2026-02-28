import { useEffect } from 'react';
import usePlayerStore from '../stores/playerStore';
import toast from 'react-hot-toast';

const useKeyboardShortcuts = () => {
  const {
    isPlaying,
    togglePlay,
    nextTrack,
    previousTrack,
    toggleMute,
    volume,
    setVolume,
    toggleShuffle,
    cycleRepeat,
    currentTrack,
  } = usePlayerStore();

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if typing in input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {
        return;
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          if (currentTrack) {
            togglePlay();
            toast.success(isPlaying ? 'Paused' : 'Playing', { duration: 1000, icon: isPlaying ? '⏸️' : '▶️' });
          }
          break;
          
        case 'ArrowRight':
          if (e.shiftKey) {
            // Skip forward 10s
            const state = usePlayerStore.getState();
            if (state.audioRef) {
              state.audioRef.currentTime = Math.min(state.duration, state.currentTime + 10);
              toast.success('+10s', { duration: 800 });
            }
          } else {
            nextTrack();
            toast.success('Next track', { duration: 1000, icon: '⏭️' });
          }
          break;
          
        case 'ArrowLeft':
          if (e.shiftKey) {
            // Skip backward 10s
            const state = usePlayerStore.getState();
            if (state.audioRef) {
              state.audioRef.currentTime = Math.max(0, state.currentTime - 10);
              toast.success('-10s', { duration: 800 });
            }
          } else {
            previousTrack();
            toast.success('Previous track', { duration: 1000, icon: '⏮️' });
          }
          break;
          
        case 'ArrowUp':
          e.preventDefault();
          setVolume(Math.min(1, volume + 0.1));
          break;
          
        case 'ArrowDown':
          e.preventDefault();
          setVolume(Math.max(0, volume - 0.1));
          break;
          
        case 'KeyM':
          toggleMute();
          toast.success('Mute toggled', { duration: 800, icon: '🔇' });
          break;
          
        case 'KeyS':
          if (!e.ctrlKey && !e.metaKey) {
            toggleShuffle();
            const shuffleState = usePlayerStore.getState().shuffle;
            toast.success(shuffleState ? 'Shuffle on' : 'Shuffle off', { duration: 1000, icon: '🔀' });
          }
          break;
          
        case 'KeyR':
          if (!e.ctrlKey && !e.metaKey) {
            cycleRepeat();
            const repeatState = usePlayerStore.getState().repeat;
            const icons = { off: '➡️', all: '🔁', one: '🔂' };
            toast.success(`Repeat: ${repeatState}`, { duration: 1000, icon: icons[repeatState] });
          }
          break;
          
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, togglePlay, nextTrack, previousTrack, toggleMute, volume, setVolume, toggleShuffle, cycleRepeat, currentTrack]);
};

export default useKeyboardShortcuts;
