import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipForward, SkipBack, Music, Terminal, Activity, Zap } from 'lucide-react';
import { Track, GameState } from './types';

const TRACKS: Track[] = [
  { id: '1', title: 'DATA_PULSE', artist: 'NEON_DRIFT', duration: '3:45', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: '2', title: 'VOID_ECHO', artist: 'GLITCH_MATRIX', duration: '4:20', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: '3', title: 'BIT_RUSH', artist: 'SYNTHETIC_MIND', duration: '2:58', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export default function App() {
  // Music Player State
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Game State
  const [gameState, setGameState] = useState<GameState>({
    snake: INITIAL_SNAKE,
    food: { x: 5, y: 5 },
    direction: { x: 0, y: -1 },
    score: 0,
    isGameOver: false,
    isPaused: true,
  });

  const currentTrack = TRACKS[currentTrackIndex];

  // Game Loop Logic
  const moveSnake = useCallback(() => {
    if (gameState.isGameOver || gameState.isPaused) return;

    setGameState((prev) => {
      const head = { 
        x: prev.snake[0].x + prev.direction.x, 
        y: prev.snake[0].y + prev.direction.y 
      };

      // Wrap around logic
      if (head.x < 0) head.x = GRID_SIZE - 1;
      if (head.x >= GRID_SIZE) head.x = 0;
      if (head.y < 0) head.y = GRID_SIZE - 1;
      if (head.y >= GRID_SIZE) head.y = 0;

      // Check collision with self
      if (prev.snake.some((segment) => segment.x === head.x && segment.y === head.y)) {
        return { ...prev, isGameOver: true };
      }

      const newSnake = [head, ...prev.snake];
      let newFood = prev.food;
      let newScore = prev.score;

      // Check collision with food
      if (head.x === prev.food.x && head.y === prev.food.y) {
        newScore += 10;
        newFood = {
          x: Math.floor(Math.random() * GRID_SIZE),
          y: Math.floor(Math.random() * GRID_SIZE),
        };
      } else {
        newSnake.pop();
      }

      return { ...prev, snake: newSnake, food: newFood, score: newScore };
    });
  }, [gameState.isGameOver, gameState.isPaused]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState.isGameOver) return;
      
      switch (e.key) {
        case 'ArrowUp':
          if (gameState.direction.y === 0) setGameState(prev => ({ ...prev, direction: { x: 0, y: -1 }, isPaused: false }));
          break;
        case 'ArrowDown':
          if (gameState.direction.y === 0) setGameState(prev => ({ ...prev, direction: { x: 0, y: 1 }, isPaused: false }));
          break;
        case 'ArrowLeft':
          if (gameState.direction.x === 0) setGameState(prev => ({ ...prev, direction: { x: -1, y: 0 }, isPaused: false }));
          break;
        case 'ArrowRight':
          if (gameState.direction.x === 0) setGameState(prev => ({ ...prev, direction: { x: 1, y: 0 }, isPaused: false }));
          break;
        case ' ':
          setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }));
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState.direction, gameState.isGameOver]);

  useEffect(() => {
    const interval = setInterval(moveSnake, 150);
    return () => clearInterval(interval);
  }, [moveSnake]);

  const resetGame = () => {
    setGameState({
      snake: INITIAL_SNAKE,
      food: { x: 5, y: 5 },
      direction: { x: 0, y: -1 },
      score: 0,
      isGameOver: false,
      isPaused: true,
    });
  };

  // Music Controls
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const skipBackward = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.play().catch(() => setIsPlaying(false));
    }
  }, [currentTrackIndex, isPlaying]);

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-4 overflow-hidden font-mono">
      {/* Background FX */}
      <div className="noise" />
      <div className="scanline" />
      
      {/* Header */}
      <div className="absolute top-8 left-8 flex items-center space-x-4">
        <div className="w-12 h-12 bg-neon-cyan/20 border border-neon-cyan flex items-center justify-center animate-pulse">
          <Terminal size={24} className="text-neon-cyan" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tighter glitch-shadow text-neon-cyan uppercase leading-none">
            CYBER_SLITHER.SYS
          </h1>
          <p className="text-[10px] text-neon-magenta/60 font-bold uppercase tracking-widest">
            STATE: {gameState.isGameOver ? 'TERMINATED' : gameState.isPaused ? 'IDLE' : 'EXECUTING'}
          </p>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-8 items-center max-w-7xl w-full">
        
        {/* Left: Stats & Info */}
        <div className="hidden lg:flex flex-col space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-6 border border-white/10 bg-black/40 backdrop-blur-md relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-neon-magenta/40" />
            <h2 className="text-xs font-bold text-white/50 uppercase mb-4 tracking-widest flex items-center">
              <Activity size={14} className="mr-2 text-neon-magenta" /> SYSTEM_VITALITY
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-[10px] text-white/40 mb-1">SCORE_INDEX</p>
                <div className="text-4xl font-bold text-neon-cyan font-mono tabular-nums">
                  {gameState.score.toString().padStart(5, '0')}
                </div>
              </div>
              <div className="h-1 bg-white/5 w-full relative">
                <motion.div 
                  className="absolute inset-0 bg-neon-cyan"
                  animate={{ width: `${Math.min((gameState.score / 200) * 100, 100)}%` }}
                />
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="p-6 border border-white/10 bg-black/40 backdrop-blur-md"
          >
            <h2 className="text-xs font-bold text-white/50 uppercase mb-4 tracking-widest flex items-center">
              <Zap size={14} className="mr-2 text-neon-cyan" /> COMMAND_MATRIX
            </h2>
            <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-white/40">
              <div className="p-2 border border-white/5 uppercase">↑ _ ASCEND</div>
              <div className="p-2 border border-white/5 uppercase">↓ _ DESCEND</div>
              <div className="p-2 border border-white/5 uppercase">← _ REVERSE</div>
              <div className="p-2 border border-white/5 uppercase">→ _ ADVANCE</div>
              <div className="p-2 border border-white/5 uppercase col-span-2 text-center border-neon-magenta/20 text-neon-magenta">SPACE _ PAUSE_EXEC</div>
            </div>
          </motion.div>
        </div>

        {/* Center: Game Window */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative group p-1 bg-gradient-to-br from-neon-cyan via-transparent to-neon-magenta shadow-[0_0_50px_-12px_rgba(0,243,255,0.3)]"
        >
          <div className="bg-black relative overflow-hidden aspect-square w-[320px] sm:w-[400px] border border-white/20">
            {/* Game Canvas Sim (Grid) */}
            <div 
              className="grid gap-[1px]" 
              style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` }}
            >
              {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
                const x = i % GRID_SIZE;
                const y = Math.floor(i / GRID_SIZE);
                const isSnake = gameState.snake.some((s) => s.x === x && s.y === y);
                const isHead = gameState.snake[0].x === x && gameState.snake[0].y === y;
                const isFood = gameState.food.x === x && gameState.food.y === y;

                return (
                  <div 
                    key={i} 
                    className={`aspect-square transition-all duration-150 ${
                      isHead ? 'bg-neon-cyan shadow-[0_0_10px_#00f3ff]' : 
                      isSnake ? 'bg-neon-cyan/40 border border-neon-cyan/20' : 
                      isFood ? 'bg-neon-magenta animate-pulse shadow-[0_0_15px_#ff00ff]' : 
                      'bg-white/5'
                    }`}
                  />
                );
              })}
            </div>

            {/* Overlays */}
            <AnimatePresence>
              {gameState.isGameOver && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-20 bg-black/90 flex flex-col items-center justify-center p-6 text-center"
                >
                  <h3 className="text-4xl font-black text-neon-magenta mb-2 glitch-anim skew-x-12">SESSION_TERMINATED</h3>
                  <p className="text-white/40 text-xs mb-6 uppercase tracking-[0.2em]">CORE_DUMP: FATAL_COLLISION_DETECTED</p>
                  <button 
                    onClick={resetGame}
                    className="px-8 py-3 bg-neon-cyan text-black font-black uppercase text-xs hover:bg-white transition-colors cursor-pointer"
                  >
                    REBOOT_SESSION
                  </button>
                </motion.div>
              )}

              {gameState.isPaused && !gameState.isGameOver && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-10 bg-black/40 flex items-center justify-center pointer-events-none"
                >
                  <div className="text-white/20 text-4xl font-black uppercase tracking-[0.5em] -rotate-12 select-none">
                    STANDBY
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {/* Decorative Corner Tabs */}
          <div className="absolute -top-1 -left-1 w-4 h-4 bg-neon-cyan z-30" />
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-neon-magenta z-30" />
        </motion.div>

        {/* Right: Music Player */}
        <div className="flex flex-col space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-6 border border-white/10 bg-black/40 backdrop-blur-md relative"
          >
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-neon-cyan/40" />
            <h2 className="text-xs font-bold text-white/50 uppercase mb-6 tracking-widest flex items-center">
              <Music size={14} className="mr-2 text-neon-magenta" /> AUDIO_STREAM
            </h2>

            <div className="relative mb-8 bg-black/60 p-4 border-l-2 border-neon-magenta">
              <div className="flex justify-between items-start mb-2">
                <span className="text-[8px] text-neon-cyan font-bold tracking-widest uppercase">Now Playing: Index_0{currentTrackIndex + 1}</span>
                <div className="flex space-x-1">
                  {[1, 2, 3].map(i => (
                    <motion.div 
                      key={i}
                      animate={isPlaying ? { height: [4, 12, 6, 14, 4] } : { height: 4 }}
                      transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                      className="w-1 bg-neon-magenta/60"
                    />
                  ))}
                </div>
              </div>
              <div className="overflow-hidden">
                <motion.h3 
                  key={currentTrack.id}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="text-xl font-black text-white glitch-shadow uppercase truncate"
                >
                  {currentTrack.title}
                </motion.h3>
                <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">BY: {currentTrack.artist}</p>
              </div>
            </div>

            <div className="flex flex-col items-center space-y-6">
              <div className="flex items-center space-x-8">
                <button 
                  onClick={skipBackward}
                  className="p-2 text-white/40 hover:text-neon-cyan transition-colors"
                >
                  <SkipBack size={24} />
                </button>
                <button 
                  onClick={togglePlay}
                  className="w-16 h-16 rounded-full border-2 border-neon-cyan/20 flex items-center justify-center text-neon-cyan hover:bg-neon-cyan/10 transition-all group active:scale-95"
                >
                  <div className="w-12 h-12 rounded-full bg-neon-cyan flex items-center justify-center text-black shadow-[0_0_20px_#00f3ff]">
                    {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
                  </div>
                </button>
                <button 
                  onClick={skipForward}
                  className="p-2 text-white/40 hover:text-neon-cyan transition-colors"
                >
                  <SkipForward size={24} />
                </button>
              </div>

              <div className="w-full space-y-2">
                <div className="flex justify-between text-[8px] text-white/40 font-bold uppercase tracking-tighter">
                  <span>00:00</span>
                  <span>{currentTrack.duration}</span>
                </div>
                <div className="h-[2px] bg-white/10 w-full relative">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={isPlaying ? { width: '100%' } : { width: '30%' }}
                    transition={isPlaying ? { duration: 180, ease: 'linear' } : { duration: 0 }}
                    className="absolute inset-0 bg-neon-magenta" 
                  />
                </div>
              </div>
            </div>

            <audio 
              ref={audioRef}
              src={currentTrack.url}
              onEnded={skipForward}
              loop={false}
            />
          </motion.div>

          {/* Track List */}
          <div className="space-y-2 overflow-y-auto max-h-[120px] pr-2 scrollbar-hide">
            {TRACKS.map((track, idx) => (
              <button
                key={track.id}
                onClick={() => {
                  setCurrentTrackIndex(idx);
                  setIsPlaying(true);
                }}
                className={`w-full text-left p-3 border text-[10px] uppercase font-bold tracking-widest transition-all ${
                  idx === currentTrackIndex 
                  ? 'border-neon-cyan bg-neon-cyan/10 text-neon-cyan' 
                  : 'border-white/5 text-white/30 hover:border-white/20'
                }`}
              >
                <span className="opacity-50 mr-2">0{idx + 1}</span> {track.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Meta */}
      <div className="absolute bottom-8 right-8 text-[10px] text-white/20 font-bold uppercase tracking-[0.3em] flex items-center">
        <span className="w-2 h-2 bg-neon-magenta/40 rounded-full mr-2 animate-pulse" />
        ENCRYPTED_LINK_ESTABLISHED // NODE_ID: {Math.random().toString(36).substring(7).toUpperCase()}
      </div>

      <div className="noise pointer-events-none opacity-[0.03]" />
    </div>
  );
}
