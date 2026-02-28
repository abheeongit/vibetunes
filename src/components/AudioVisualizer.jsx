import { useEffect, useRef, useState } from 'react';
import usePlayerStore from '../stores/playerStore';

const AudioVisualizer = ({ type = 'bars', className = '' }) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const audioContextRef = useRef(null);
  const sourceRef = useRef(null);
  
  const { audioRef, isPlaying, currentTrack } = usePlayerStore();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (!audioRef || isInitialized) return;

    try {
      // Create audio context
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioContextRef.current = new AudioContext();
      
      // Create analyser
      const analyser = audioContextRef.current.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;
      
      // Create data array
      const bufferLength = analyser.frequencyBinCount;
      dataArrayRef.current = new Uint8Array(bufferLength);
      
      // Connect audio source
      const source = audioContextRef.current.createMediaElementSource(audioRef);
      source.connect(analyser);
      analyser.connect(audioContextRef.current.destination);
      sourceRef.current = source;
      
      setIsInitialized(true);
    } catch (error) {
      console.error('Failed to initialize audio visualizer:', error);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [audioRef, isInitialized]);

  useEffect(() => {
    if (!canvasRef.current || !analyserRef.current || !dataArrayRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const analyser = analyserRef.current;
    const dataArray = dataArrayRef.current;

    // Set canvas size
    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;
      
      ctx.clearRect(0, 0, width, height);
      
      if (!isPlaying) {
        // Draw idle state
        drawIdle(ctx, width, height);
        animationRef.current = requestAnimationFrame(draw);
        return;
      }

      analyser.getByteFrequencyData(dataArray);

      if (type === 'bars') {
        drawBars(ctx, width, height, dataArray);
      } else if (type === 'wave') {
        drawWave(ctx, width, height, dataArray);
      } else if (type === 'circle') {
        drawCircle(ctx, width, height, dataArray);
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, type]);

  const drawIdle = (ctx, width, height) => {
    const barCount = 32;
    const barWidth = width / barCount - 2;
    const centerY = height / 2;
    
    ctx.fillStyle = 'rgba(217, 70, 239, 0.2)';
    
    for (let i = 0; i < barCount; i++) {
      const barHeight = 4 + Math.sin(Date.now() / 500 + i * 0.2) * 3;
      const x = i * (barWidth + 2);
      ctx.fillRect(x, centerY - barHeight / 2, barWidth, barHeight);
    }
  };

  const drawBars = (ctx, width, height, dataArray) => {
    const barCount = 64;
    const barWidth = width / barCount - 1;
    
    // Create gradient
    const gradient = ctx.createLinearGradient(0, height, 0, 0);
    gradient.addColorStop(0, 'rgba(217, 70, 239, 0.8)');
    gradient.addColorStop(0.5, 'rgba(168, 85, 247, 0.8)');
    gradient.addColorStop(1, 'rgba(14, 165, 233, 0.8)');
    
    ctx.fillStyle = gradient;

    for (let i = 0; i < barCount; i++) {
      const index = Math.floor(i * dataArray.length / barCount);
      const barHeight = (dataArray[index] / 255) * height * 0.9;
      const x = i * (barWidth + 1);
      
      // Draw bar with rounded top
      ctx.beginPath();
      ctx.roundRect(x, height - barHeight, barWidth, barHeight, [barWidth / 2, barWidth / 2, 0, 0]);
      ctx.fill();
    }
  };

  const drawWave = (ctx, width, height, dataArray) => {
    ctx.beginPath();
    ctx.moveTo(0, height / 2);

    const sliceWidth = width / dataArray.length;
    let x = 0;

    for (let i = 0; i < dataArray.length; i++) {
      const v = dataArray[i] / 255;
      const y = height / 2 + (v - 0.5) * height * 0.8;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
      x += sliceWidth;
    }

    ctx.lineTo(width, height / 2);
    
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, 'rgba(217, 70, 239, 0.8)');
    gradient.addColorStop(0.5, 'rgba(168, 85, 247, 0.8)');
    gradient.addColorStop(1, 'rgba(14, 165, 233, 0.8)');
    
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Fill under the wave
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    
    const fillGradient = ctx.createLinearGradient(0, 0, 0, height);
    fillGradient.addColorStop(0, 'rgba(217, 70, 239, 0.3)');
    fillGradient.addColorStop(1, 'rgba(217, 70, 239, 0)');
    ctx.fillStyle = fillGradient;
    ctx.fill();
  };

  const drawCircle = (ctx, width, height, dataArray) => {
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.35;
    
    const barCount = 64;
    const angleStep = (Math.PI * 2) / barCount;
    
    for (let i = 0; i < barCount; i++) {
      const index = Math.floor(i * dataArray.length / barCount);
      const amplitude = dataArray[index] / 255;
      const barLength = radius * 0.5 * amplitude + 5;
      
      const angle = i * angleStep - Math.PI / 2;
      const x1 = centerX + Math.cos(angle) * radius;
      const y1 = centerY + Math.sin(angle) * radius;
      const x2 = centerX + Math.cos(angle) * (radius + barLength);
      const y2 = centerY + Math.sin(angle) * (radius + barLength);
      
      const hue = (i / barCount) * 60 + 280; // Purple to cyan range
      ctx.strokeStyle = `hsla(${hue}, 80%, 60%, 0.8)`;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    
    // Draw center circle
    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    gradient.addColorStop(0, 'rgba(217, 70, 239, 0.3)');
    gradient.addColorStop(1, 'rgba(217, 70, 239, 0)');
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    
    ctx.strokeStyle = 'rgba(217, 70, 239, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  if (!currentTrack) return null;

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-full ${className}`}
      style={{ display: 'block' }}
    />
  );
};

export default AudioVisualizer;
