import { CheckCircle, XCircle } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface FeedbackModalProps {
  isCorrect: boolean;
  onClose: () => void;
}

export default function FeedbackModal({
  isCorrect,
  onClose,
}: FeedbackModalProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const duration = isCorrect ? 4000 : 3000;
    const timer = setTimeout(onClose, duration);

    return () => {
      clearTimeout(timer);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, [onClose, isCorrect]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div
        className={`relative max-w-md w-full rounded-3xl shadow-2xl p-8 sm:p-12 text-center transform animate-bounce-in ${
          isCorrect
            ? 'bg-gradient-to-br from-green-400 to-emerald-500'
            : 'bg-gradient-to-br from-red-400 to-pink-500'
        }`}
      >
        <div className="absolute inset-0 overflow-hidden rounded-3xl">
          {[...Array(15)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: '-10%',
                animationDelay: `${Math.random() * 0.5}s`,
              }}
            >
              {isCorrect ? '⭐' : '💫'}
            </div>
          ))}
        </div>

        <div className="relative z-10">
          <div className="mb-6 flex justify-center animate-scale-bounce">
            {isCorrect ? (
              <div className="relative">
                <CheckCircle className="w-24 h-24 sm:w-32 sm:h-32 text-white drop-shadow-lg" />
                <div className="absolute inset-0 animate-ping-slow">
                  <CheckCircle className="w-24 h-24 sm:w-32 sm:h-32 text-white opacity-75" />
                </div>
              </div>
            ) : (
              <div className="relative">
                <XCircle className="w-24 h-24 sm:w-32 sm:h-32 text-white drop-shadow-lg" />
                <div className="absolute inset-0 animate-shake">
                  <XCircle className="w-24 h-24 sm:w-32 sm:h-32 text-white opacity-75" />
                </div>
              </div>
            )}
          </div>

          <h2 className="text-4xl sm:text-6xl font-black text-white mb-6 drop-shadow-lg animate-slide-up">
            {isCorrect ? 'BENAR!' : 'COBA LAGI!'}
          </h2>

          <div className="text-6xl sm:text-8xl animate-bounce-in" style={{ animationDelay: '0.2s' }}>
            {isCorrect ? '🎉' : '💪'}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes bounce-in {
          0% {
            transform: scale(0.3) rotate(-10deg);
            opacity: 0;
          }
          50% {
            transform: scale(1.05) rotate(5deg);
          }
          100% {
            transform: scale(1) rotate(0);
            opacity: 1;
          }
        }

        @keyframes scale-bounce {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.1);
          }
        }

        @keyframes slide-up {
          from {
            transform: translateY(20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        @keyframes confetti {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }

        @keyframes ping-slow {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          75%, 100% {
            transform: scale(1.5);
            opacity: 0;
          }
        }

        @keyframes shake {
          0%, 100% {
            transform: translateX(0);
          }
          25% {
            transform: translateX(-10px) rotate(-5deg);
          }
          75% {
            transform: translateX(10px) rotate(5deg);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }

        .animate-bounce-in {
          animation: bounce-in 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }

        .animate-scale-bounce {
          animation: scale-bounce 0.6s ease-in-out infinite;
        }

        .animate-slide-up {
          animation: slide-up 0.6s ease-out;
        }

        .animate-confetti {
          animation: confetti 2s ease-out forwards;
        }

        .animate-ping-slow {
          animation: ping-slow 1s cubic-bezier(0, 0, 0.2, 1) infinite;
        }

        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}
