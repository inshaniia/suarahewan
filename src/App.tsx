import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import CoverPage from './components/CoverPage';
import Quiz from './components/Quiz';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import { supabase, Question } from './lib/supabase';

function App() {
  const [showQuiz, setShowQuiz] = useState(false);
  const [adminSession, setAdminSession] = useState(false);
  const [loading, setLoading] = useState(true);
  const [preloadedQuestions, setPreloadedQuestions] = useState<Question[] | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    checkAdminSession();
    preloadQuestions();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        setAdminSession(false);
        navigate('/');
      } else if (event === 'SIGNED_IN') {
        setAdminSession(true);
        navigate('/admin');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  async function checkAdminSession() {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setAdminSession(!!session);
    } finally {
      setLoading(false);
    }
  }

  async function preloadQuestions() {
    try {
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .eq('is_active', true)
        .order('order');

      if (!error && data && data.length > 0) {
        const { data: settings } = await supabase
          .from('quiz_settings')
          .select('shuffle_mode')
          .maybeSingle();

        if (settings?.shuffle_mode) {
          const shuffled = [...data].sort(() => Math.random() - 0.5);
          setPreloadedQuestions(shuffled);
        } else {
          setPreloadedQuestions(data);
        }
      }
    } catch (error) {
      console.error('Error preloading questions:', error);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-400 via-sky-400 to-cyan-500 flex items-center justify-center">
        <div className="text-6xl animate-bounce">🐾</div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          !showQuiz ? (
            <CoverPage onStart={() => setShowQuiz(true)} />
          ) : (
            <Quiz
              onBackToHome={() => setShowQuiz(false)}
              preloadedQuestions={preloadedQuestions}
            />
          )
        }
      />
      <Route
        path="/admin"
        element={
          !adminSession ? (
            <AdminLogin onLoginSuccess={() => setAdminSession(true)} />
          ) : (
            <AdminDashboard onLogout={() => setAdminSession(false)} />
          )
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
