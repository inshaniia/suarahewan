import { useEffect, useRef, useState } from 'react';
import { Play, Pause, ChevronRight } from 'lucide-react';
import { supabase, Question } from '../lib/supabase';
import FeedbackModal from './FeedbackModal';

interface QuizProps {
  onBackToHome: () => void;
  preloadedQuestions?: Question[] | null;
}

export default function Quiz({ onBackToHome, preloadedQuestions }: QuizProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPortrait, setIsPortrait] = useState(window.innerHeight > window.innerWidth);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (preloadedQuestions) {
      setQuestions(preloadedQuestions);
      setLoading(false);
    } else {
      loadQuestions();
    }
  }, [preloadedQuestions]);

  useEffect(() => {
    const handleOrientationChange = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
    };

    window.addEventListener('orientationchange', handleOrientationChange);
    window.addEventListener('resize', handleOrientationChange);

    return () => {
      window.removeEventListener('orientationchange', handleOrientationChange);
      window.removeEventListener('resize', handleOrientationChange);
    };
  }, []);

  useEffect(() => {
    if (questions.length > 0) {
      stopSound();
      playSound();
    }
  }, [currentQuestion, questions]);

  useEffect(() => {
    return () => {
      stopSound();
    };
  }, []);

  async function loadQuestions() {
    try {
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .eq('is_active', true)
        .order('order');

      if (error) throw error;

      if (data && data.length > 0) {
        const { data: settings } = await supabase
          .from('quiz_settings')
          .select('shuffle_mode')
          .maybeSingle();

        if (settings?.shuffle_mode) {
          const shuffled = [...data].sort(() => Math.random() - 0.5);
          setQuestions(shuffled);
        } else {
          setQuestions(data);
        }
      }
    } catch (error) {
      console.error('Error loading questions:', error);
    } finally {
      setLoading(false);
    }
  }

  function playSound() {
    if (questions.length === 0) return;

    const currentQ = questions[currentQuestion % questions.length];

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    const audio = new Audio(currentQ.sound_url);
    audio.loop = true;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      audio.currentTime = 0;
      audio.play();
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    audioRef.current = audio;
    audio.play().catch(() => setIsPlaying(false));
  }

  function stopSound() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  }

  function toggleAudio() {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => setIsPlaying(false));
    }
  }

  async function handleImageClick(imageType: 'image_1' | 'image_2') {
    if (questions.length === 0) return;

    stopSound();

    const currentQ = questions[currentQuestion % questions.length];
    const correctAnswers = new Set<'image_1' | 'image_2'>();
    if (currentQ.image_1_correct) correctAnswers.add('image_1');
    if (currentQ.image_2_correct) correctAnswers.add('image_2');

    const selectedAnswer = new Set<'image_1' | 'image_2'>([imageType]);
    const isAnswerCorrect =
      selectedAnswer.size === correctAnswers.size &&
      Array.from(selectedAnswer).every((answer) => correctAnswers.has(answer));

    try {
      const { data } = await supabase
        .from('feedback_sounds')
        .select('correct_sound_url, incorrect_sound_url')
        .maybeSingle();

      if (data) {
        const url = isAnswerCorrect ? data.correct_sound_url : data.incorrect_sound_url;
        if (url) {
          const audio = new Audio(url);
          audio.play().catch(() => {});
        }
      }
    } catch (err) {
      console.error('Error loading feedback sound:', err);
    }

    setIsCorrect(isAnswerCorrect);
    setShowFeedback(true);

    if (isAnswerCorrect) {
      setTimeout(() => {
        setShowFeedback(false);
        setCurrentQuestion((prev) => prev + 1);
      }, 4000);
    } else {
      setTimeout(() => {
        setShowFeedback(false);
        playSound();
      }, 3000);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-400 via-sky-400 to-cyan-500 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full border-4 border-white/30 border-t-white animate-spin" />
          <p className="text-white font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-400 via-sky-400 to-cyan-500 flex items-center justify-center p-4 sm:p-8">
        <div className="bg-white rounded-3xl shadow-2xl p-8 sm:p-12 text-center max-w-lg w-full">
          <div className="text-8xl mb-6">😢</div>
          <h2 className="text-3xl sm:text-4xl font-black text-gray-800 mb-4">
            Belum Ada Pertanyaan
          </h2>
          <p className="text-xl sm:text-2xl text-gray-600 mb-8">
            Mohon tambahkan data pertanyaan di CMS terlebih dahulu
          </p>
          <button
            onClick={onBackToHome}
            className="px-6 sm:px-8 py-3 sm:py-4 text-xl sm:text-2xl font-bold text-white bg-blue-500 rounded-full hover:bg-blue-600 transition-all duration-300 hover:scale-105"
          >
            Kembali ke Home
          </button>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentQuestion % questions.length];

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-blue-400 via-sky-500 to-cyan-500 flex flex-col">
      <div className="flex-1 flex flex-col max-w-6xl mx-auto w-full px-2 sm:px-8 py-3 sm:py-8">
        <div className="flex justify-between items-center mb-3 sm:mb-6 gap-2 flex-shrink-0">
          <div className="text-base sm:text-3xl font-black text-white drop-shadow-lg">
            Soal {(currentQuestion % questions.length) + 1} / {questions.length}
          </div>

          <div className="flex items-center gap-1 sm:gap-4">
            <button
              onClick={toggleAudio}
              className="flex items-center gap-1 px-2 sm:px-6 py-1.5 sm:py-3 text-sm sm:text-lg font-bold text-blue-600 bg-white rounded-full hover:bg-gray-100 transition-all duration-300 shadow-lg"
            >
              {isPlaying ? (
                <Pause size={16} className="sm:w-6 sm:h-6" />
              ) : (
                <Play size={16} className="sm:w-6 sm:h-6" />
              )}
              <span className="hidden xs:inline">{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              onClick={() => {
                stopSound();
                setCurrentQuestion((prev) => prev + 1);
              }}
              className="flex items-center gap-1 px-2 sm:px-6 py-1.5 sm:py-3 text-sm sm:text-lg font-bold text-blue-600 bg-white rounded-full hover:bg-gray-100 transition-all duration-300 shadow-lg"
            >
              <span className="hidden xs:inline">Next</span>
              <ChevronRight size={16} className="sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        <div className="text-center mb-3 sm:mb-6 flex-shrink-0">
          <p className="text-lg sm:text-4xl text-white font-bold flex items-center justify-center gap-1 sm:gap-3 drop-shadow-lg">
            {isPlaying ? (
              <Pause size={20} className="sm:w-10 sm:h-10 animate-pulse" />
            ) : (
              <Play size={20} className="sm:w-10 sm:h-10" />
            )}
            Dengarkan suaranya!
          </p>
        </div>

        <div className={`flex-1 grid gap-2 sm:gap-6 md:gap-8 ${isPortrait ? 'grid-cols-1' : 'grid-cols-2'} min-h-0 items-center`}>
          <button
            onClick={() => handleImageClick('image_1')}
            className="group relative overflow-hidden rounded-2xl shadow-xl transform transition-all duration-300 hover:scale-105 hover:shadow-2xl active:scale-95 animate-fade-in-up min-h-0 h-full flex items-center justify-center"
          >
            <div className="w-full h-full overflow-hidden bg-white flex items-center justify-center">
              <img
                src={currentQ.image_1_url}
                alt="Option 1"
                className="max-w-full max-h-full object-contain transition-transform duration-500 group-hover:scale-110"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </button>

          <button
            onClick={() => handleImageClick('image_2')}
            className="group relative overflow-hidden rounded-2xl shadow-xl transform transition-all duration-300 hover:scale-105 hover:shadow-2xl active:scale-95 animate-fade-in-up min-h-0 h-full flex items-center justify-center"
          >
            <div className="w-full h-full overflow-hidden bg-white flex items-center justify-center">
              <img
                src={currentQ.image_2_url}
                alt="Option 2"
                className="max-w-full max-h-full object-contain transition-transform duration-500 group-hover:scale-110"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </button>
        </div>
      </div>

      {showFeedback && (
        <FeedbackModal
          isCorrect={isCorrect}
          onClose={() => setShowFeedback(false)}
        />
      )}

      <style>{`
        @keyframes fade-in-up {
          from {
            transform: translateY(30px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out both;
        }
      `}</style>
    </div>
  );
}
