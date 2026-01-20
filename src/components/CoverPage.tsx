import { Sparkles } from 'lucide-react';

interface CoverPageProps {
  onStart: () => void;
}

export default function CoverPage({ onStart }: CoverPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-sky-400 to-cyan-400 flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`,
            }}
          >
            <Sparkles
              className="text-white/20"
              size={20 + Math.random() * 30}
            />
          </div>
        ))}
      </div>

      <div className="relative z-10 text-center">
        <div className="mb-6 sm:mb-8 animate-bounce-slow">
          <div className="text-7xl sm:text-9xl mb-4 drop-shadow-lg">🐘</div>
        </div>

        <h1 className="text-5xl sm:text-6xl md:text-8xl font-black text-white mb-4 sm:mb-6 drop-shadow-2xl tracking-tight animate-scale-in">
          Kuis Hewan
        </h1>

        <p className="text-2xl sm:text-3xl md:text-4xl font-bold text-white/90 mb-8 sm:mb-12 drop-shadow-lg animate-fade-in">
          Untuk Zaydan 🎉
        </p>

        <button
          onClick={onStart}
          className="group relative px-12 sm:px-16 py-6 sm:py-8 text-3xl sm:text-4xl font-black text-blue-600 bg-white rounded-full shadow-2xl transform transition-all duration-300 hover:scale-110 hover:shadow-3xl active:scale-95 animate-pulse-slow"
        >
          <span className="relative z-10">MULAI!</span>
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-300 to-cyan-300 opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
        </button>

        <div className="mt-8 sm:mt-12 flex justify-center gap-2 sm:gap-4">
          {['🐰', '🐱', '🦎', '🦌', '🦒'].map((emoji, i) => (
            <div
              key={i}
              className="text-3xl sm:text-5xl animate-bounce"
              style={{
                animationDelay: `${i * 0.2}s`,
                animationDuration: '2s',
              }}
            >
              {emoji}
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
            opacity: 0.3;
          }
          50% {
            transform: translateY(-30px) rotate(180deg);
            opacity: 0.6;
          }
        }

        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-20px);
          }
        }

        @keyframes scale-in {
          0% {
            transform: scale(0.8);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        @keyframes fade-in {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulse-slow {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }

        .animate-scale-in {
          animation: scale-in 0.6s ease-out;
        }

        .animate-fade-in {
          animation: fade-in 0.8s ease-out 0.3s both;
        }

        .animate-pulse-slow {
          animation: pulse-slow 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
