import logo from '../assets/8073927aac7f277f9a509202fa2f1e9e38c58702.png';

interface LoadingSplashProps {
  message?: string;
}

export function LoadingSplash({ message = 'Cargando...' }: LoadingSplashProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex flex-col items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <div className="mb-8">
        <img
          src={logo}
          alt="PsicoAgenda"
          className="h-28 w-28 rounded-2xl object-cover border border-slate-700/80 shadow-2xl"
          style={{ animation: 'pulse 2s cubic-bezier(0.22, 1, 0.36, 1) infinite' }}
        />
      </div>

      <div className="text-center">
        <p className="text-slate-100 font-medium mb-4">{message}</p>

        <div className="flex gap-2 justify-center" aria-hidden="true">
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
