/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Timer, Play, RotateCcw, CheckCircle2, User, Briefcase, Loader2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { PROFESSIONS } from './constants';
import { generateProfessionImage } from './services/geminiService';

type GameState = 'START' | 'PLAYING' | 'LOADING' | 'FINISHED';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('START');
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [currentProfessionIndex, setCurrentProfessionIndex] = useState(0);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const shuffledProfessions = useRef<string[]>([]);

  const shuffleArray = (array: string[]) => {
    return [...array].sort(() => Math.random() - 0.5);
  };

  const loadNextProfession = useCallback(async () => {
    if (currentProfessionIndex >= shuffledProfessions.current.length) {
      setGameState('FINISHED');
      return;
    }

    setIsImageLoading(true);
    const profession = shuffledProfessions.current[currentProfessionIndex];
    const imageUrl = await generateProfessionImage(profession);
    setCurrentImage(imageUrl);
    setIsImageLoading(false);
  }, [currentProfessionIndex]);

  const startGame = async () => {
    shuffledProfessions.current = shuffleArray(PROFESSIONS);
    setScore(0);
    setTimeLeft(60);
    setCurrentProfessionIndex(0);
    setGameState('LOADING');
    await loadNextProfession();
    setGameState('PLAYING');
  };

  const handleCorrect = async () => {
    setScore(prev => prev + 1);
    setCurrentProfessionIndex(prev => prev + 1);
    await loadNextProfession();
  };

  useEffect(() => {
    if (gameState === 'PLAYING' && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setGameState('FINISHED');
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState, timeLeft]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 bg-zinc-950">
      <AnimatePresence mode="wait">
        {gameState === 'START' && (
          <motion.div
            key="start"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-2xl w-full text-center space-y-8"
          >
            <div className="space-y-4">
              <h1 className="font-display text-7xl md:text-9xl text-neon-yellow uppercase tracking-tighter leading-none">
                Pantomimo
              </h1>
              <p className="font-mono text-neon-blue text-xl uppercase tracking-widest">
                Kasblar O'yini
              </p>
            </div>

            <div className="brutal-card text-left space-y-4">
              <h2 className="font-display text-3xl text-white uppercase">Qoidalar:</h2>
              <ul className="space-y-2 font-sans text-zinc-400 text-lg">
                <li className="flex items-start gap-3">
                  <span className="text-neon-pink font-bold">01.</span>
                  Rasmga qarang va uni so'zsiz harakatlar bilan ko'rsating.
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-neon-pink font-bold">02.</span>
                  O'quvchilar kasbni topishlari kerak.
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-neon-pink font-bold">03.</span>
                  1 daqiqa ichida maksimal ball to'plashga harakat qiling.
                </li>
              </ul>
            </div>

            <button onClick={startGame} className="brutal-btn w-full md:w-auto flex items-center justify-center gap-3">
              <Play className="w-8 h-8 fill-current" />
              Boshlash
            </button>
          </motion.div>
        )}

        {gameState === 'LOADING' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-6"
          >
            <Loader2 className="w-16 h-16 text-neon-yellow animate-spin" />
            <p className="font-display text-3xl uppercase tracking-widest text-white">
              Tayyorlaning...
            </p>
          </motion.div>
        )}

        {gameState === 'PLAYING' && (
          <motion.div
            key="playing"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-4xl flex flex-col gap-6"
          >
            <div className="flex justify-between items-center w-full">
              <div className="brutal-border bg-neon-pink text-black px-6 py-2 flex items-center gap-3">
                <Timer className="w-6 h-6" />
                <span className="font-display text-3xl">{timeLeft}s</span>
              </div>
              <div className="brutal-border bg-neon-blue text-black px-6 py-2 flex items-center gap-3">
                <Trophy className="w-6 h-6" />
                <span className="font-display text-3xl">{score}</span>
              </div>
            </div>

            <div className="relative aspect-square w-full max-w-md mx-auto brutal-border bg-white overflow-hidden">
              {isImageLoading ? (
                <div className="absolute inset-0 flex items-center justify-center bg-zinc-900">
                  <Loader2 className="w-12 h-12 text-neon-yellow animate-spin" />
                </div>
              ) : (
                <img
                  src={currentImage || 'https://picsum.photos/400/400?grayscale'}
                  alt="Profession"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              )}
              <div className="absolute bottom-0 left-0 right-0 bg-black/80 p-4 border-t-4 border-white">
                <p className="font-display text-2xl text-center text-neon-yellow uppercase tracking-tight">
                  {shuffledProfessions.current[currentProfessionIndex]}
                </p>
              </div>
            </div>

            <div className="flex justify-center mt-4">
              <button
                onClick={handleCorrect}
                disabled={isImageLoading}
                className="brutal-btn bg-emerald-400 flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="w-8 h-8" />
                To'g'ri Topildi!
              </button>
            </div>
          </motion.div>
        )}

        {gameState === 'FINISHED' && (
          <motion.div
            key="finished"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-8"
          >
            <div className="space-y-2">
              <h2 className="font-display text-8xl text-neon-pink uppercase">Vaqt Tugadi!</h2>
              <p className="font-mono text-zinc-400 text-xl">O'yin yakunlandi</p>
            </div>

            <div className="brutal-card bg-zinc-900 flex flex-col items-center gap-4 py-12">
              <Trophy className="w-20 h-20 text-neon-yellow" />
              <div className="space-y-1">
                <p className="font-mono text-zinc-500 uppercase tracking-widest">Sizning natijangiz:</p>
                <p className="font-display text-9xl text-white">{score}</p>
              </div>
              <p className="font-mono text-neon-blue text-xl uppercase">Topilgan kasblar</p>
            </div>

            <div className="flex flex-col md:flex-row gap-4 justify-center">
              <button onClick={startGame} className="brutal-btn flex items-center justify-center gap-3">
                <RotateCcw className="w-6 h-6" />
                Qayta O'ynash
              </button>
              <button onClick={() => setGameState('START')} className="brutal-btn bg-white text-black flex items-center justify-center gap-3">
                Bosh sahifa
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="fixed bottom-4 left-4 right-4 flex justify-between items-center pointer-events-none opacity-30">
        <div className="font-mono text-xs uppercase tracking-tighter">Pantomimo v1.0</div>
        <div className="font-mono text-xs uppercase tracking-tighter">Creative Education Tool</div>
      </footer>
    </div>
  );
}
