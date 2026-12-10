import { useEffect } from 'react';
import logo from '../assets/8073927aac7f277f9a509202fa2f1e9e38c58702.png';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 1800);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      className="fixed inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex flex-col items-center justify-center z-50"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center">
        <img
          src={logo}
          alt="PsicoAgenda"
          className="w-36 h-36 rounded-3xl object-cover border border-slate-700/80 shadow-2xl mb-6 md:w-44 md:h-44"
          style={{ animation: 'pulse 2s cubic-bezier(0.22, 1, 0.36, 1) infinite' }}
        />

        <div className="text-center px-4">
          <h1 className="text-white mb-2 text-2xl font-semibold tracking-tight">PsicoAgenda</h1>
          <p className="text-slate-300 text-sm">
            Sistema de gestión para profesionales de la salud mental
          </p>
        </div>

        <div className="mt-6 flex gap-2" aria-hidden="true">
          <div
            className="w-2.5 h-2.5 bg-teal-400 rounded-full"
            style={{ animation: 'pulse 1.4s cubic-bezier(0.22, 1, 0.36, 1) infinite' }}
          />
          <div
            className="w-2.5 h-2.5 bg-teal-400/75 rounded-full"
            style={{ animation: 'pulse 1.4s cubic-bezier(0.22, 1, 0.36, 1) infinite 0.2s' }}
          />
          <div
            className="w-2.5 h-2.5 bg-teal-400/50 rounded-full"
            style={{ animation: 'pulse 1.4s cubic-bezier(0.22, 1, 0.36, 1) infinite 0.4s' }}
          />
        </div>
      </div>
    </div>
  );
}
