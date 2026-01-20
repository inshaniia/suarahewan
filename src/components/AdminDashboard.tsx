import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, LogOut, Save, X, Music, Image as ImageIcon, Check, Shuffle, Volume2 } from 'lucide-react';
import { supabase, Question } from '../lib/supabase';
import FeedbackSoundsSettings from './FeedbackSoundsSettings';

interface AdminDashboardProps {
  onLogout: () => void;
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [shuffleMode, setShuffleMode] = useState(false);
  const [showFeedbackSettings, setShowFeedbackSettings] = useState(false);
  const [formData, setFormData] = useState<Partial<Question>>({
    name: '',
    sound_url: '',
    image_1_url: '',
    image_1_correct: false,
    image_2_url: '',
    image_2_correct: false,
    is_active: true,
    order: 0,
  });

  useEffect(() => {
    loadQuestions();
    loadShuffleSettings();
  }, []);

  async function loadQuestions() {
    try {
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .order('order');

      if (error) throw error;
      setQuestions(data || []);
    } catch (err) {
      setError('Gagal memuat data pertanyaan');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function loadShuffleSettings() {
    try {
      const { data, error } = await supabase
        .from('quiz_settings')
        .select('shuffle_mode')
        .maybeSingle();

      if (error) throw error;
      setShuffleMode(data?.shuffle_mode || false);
    } catch (err) {
      console.error('Gagal memuat shuffle settings:', err);
    }
  }

  async function toggleShuffleMode() {
    try {
      const newShuffleMode = !shuffleMode;

      const { data: existing } = await supabase
        .from('quiz_settings')
        .select('id')
        .maybeSingle();

      if (existing) {
        const { error } = await supabase
          .from('quiz_settings')
          .update({ shuffle_mode: newShuffleMode })
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('quiz_settings')
          .insert({ shuffle_mode: newShuffleMode });

        if (error) throw error;
      }

      setShuffleMode(newShuffleMode);
      setSuccess(`Mode acak ${newShuffleMode ? 'diaktifkan' : 'dinonaktifkan'}`);
    } catch (err) {
      setError('Gagal mengubah mode acak');
      console.error(err);
    }
  }

  async function handleSave() {
    if (!formData.name || !formData.sound_url || !formData.image_1_url || !formData.image_2_url) {
      setError('Semua field harus diisi');
      return;
    }

    try {
      setError('');
      setSuccess('');

      if (editingId) {
        const { error } = await supabase
          .from('questions')
          .update(formData)
          .eq('id', editingId);

        if (error) throw error;
        setSuccess('Pertanyaan berhasil diperbarui');
      } else {
        const { error } = await supabase.from('questions').insert([formData]);

        if (error) throw error;
        setSuccess('Pertanyaan berhasil ditambahkan');
      }

      resetForm();
      loadQuestions();
    } catch (err) {
      setError('Gagal menyimpan data');
      console.error(err);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Yakin ingin menghapus pertanyaan ini?')) return;

    try {
      const { error } = await supabase.from('questions').delete().eq('id', id);

      if (error) throw error;
      setSuccess('Pertanyaan berhasil dihapus');
      loadQuestions();
    } catch (err) {
      setError('Gagal menghapus data');
      console.error(err);
    }
  }

  function handleEdit(question: Question) {
    setEditingId(question.id);
    setFormData(question);
    setIsAdding(false);
  }

  function resetForm() {
    setEditingId(null);
    setIsAdding(false);
    setFormData({
      name: '',
      sound_url: '',
      image_1_url: '',
      image_1_correct: false,
      image_2_url: '',
      image_2_correct: false,
      is_active: true,
      order: 0,
    });
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    onLogout();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full border-4 border-blue-200 border-t-blue-500 animate-spin" />
          <p className="text-gray-600 font-semibold">Memuat data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-4xl sm:text-5xl font-black text-gray-900">
              Kelola Pertanyaan
            </h1>
            <p className="text-gray-600 mt-2">Atur soal kuis dan jawaban</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-6 py-3 text-lg font-bold text-white bg-red-500 rounded-full hover:bg-red-600 hover:shadow-lg transition-all duration-300 hover:scale-105"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-2xl text-red-700 font-semibold flex items-start gap-3">
            <div className="flex-1">{error}</div>
            <button
              onClick={() => setError('')}
              className="text-red-700 hover:text-red-900"
            >
              <X size={20} />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 border-2 border-green-200 rounded-2xl text-green-700 font-semibold flex items-start gap-3">
            <div className="flex-1">{success}</div>
            <button
              onClick={() => setSuccess('')}
              className="text-green-700 hover:text-green-900"
            >
              <X size={20} />
            </button>
          </div>
        )}

        {editingId || isAdding ? (
          <div className="bg-white rounded-3xl shadow-xl p-6 sm:p-8 mb-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-black text-gray-900">
                {editingId ? 'Edit Pertanyaan' : 'Tambah Pertanyaan Baru'}
              </h2>
              <button
                onClick={resetForm}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSave();
              }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Judul Pertanyaan *
                  </label>
                  <input
                    type="text"
                    value={formData.name || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Contoh: Kelinci"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Urutan Pertanyaan *
                  </label>
                  <input
                    type="number"
                    value={formData.order || 0}
                    onChange={(e) =>
                      setFormData({ ...formData, order: parseInt(e.target.value) })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  URL File Suara *
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={formData.sound_url || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, sound_url: e.target.value })
                    }
                    placeholder="https://example.com/suara.mp3"
                    className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors"
                  />
                  {formData.sound_url && (
                    <button
                      type="button"
                      onClick={() => {
                        const audio = new Audio(formData.sound_url);
                        audio.play();
                      }}
                      className="px-4 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center gap-2"
                    >
                      <Music size={18} />
                      Test
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl p-6 border-2 border-blue-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Pilihan Jawaban</h3>

                <div className="space-y-4">
                  <div className="bg-white rounded-xl p-4 border-2 border-gray-200">
                    <div className="flex items-start gap-4">
                      <div className="flex-1">
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                          Gambar Pilihan 1 *
                        </label>
                        <input
                          type="url"
                          value={formData.image_1_url || ''}
                          onChange={(e) =>
                            setFormData({ ...formData, image_1_url: e.target.value })
                          }
                          placeholder="https://example.com/gambar1.jpg"
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors text-sm"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            image_1_correct: !formData.image_1_correct,
                          })
                        }
                        className={`p-3 rounded-xl font-bold transition-all duration-200 flex items-center gap-2 ${
                          formData.image_1_correct
                            ? 'bg-green-500 text-white shadow-lg'
                            : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                        }`}
                        title="Tandai sebagai jawaban benar"
                      >
                        <Check size={20} />
                        Benar
                      </button>
                    </div>
                    {formData.image_1_url && (
                      <div className="mt-3 rounded-lg overflow-hidden border-2 border-gray-200 max-w-xs">
                        <img
                          src={formData.image_1_url}
                          alt="Preview 1"
                          className="w-full h-48 object-cover"
                        />
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-xl p-4 border-2 border-gray-200">
                    <div className="flex items-start gap-4">
                      <div className="flex-1">
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                          Gambar Pilihan 2 *
                        </label>
                        <input
                          type="url"
                          value={formData.image_2_url || ''}
                          onChange={(e) =>
                            setFormData({ ...formData, image_2_url: e.target.value })
                          }
                          placeholder="https://example.com/gambar2.jpg"
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors text-sm"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            image_2_correct: !formData.image_2_correct,
                          })
                        }
                        className={`p-3 rounded-xl font-bold transition-all duration-200 flex items-center gap-2 ${
                          formData.image_2_correct
                            ? 'bg-green-500 text-white shadow-lg'
                            : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                        }`}
                        title="Tandai sebagai jawaban benar"
                      >
                        <Check size={20} />
                        Benar
                      </button>
                    </div>
                    {formData.image_2_url && (
                      <div className="mt-3 rounded-lg overflow-hidden border-2 border-gray-200 max-w-xs">
                        <img
                          src={formData.image_2_url}
                          alt="Preview 2"
                          className="w-full h-48 object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active || false}
                  onChange={(e) =>
                    setFormData({ ...formData, is_active: e.target.checked })
                  }
                  className="w-5 h-5 rounded border-2 border-gray-200 cursor-pointer"
                />
                <label htmlFor="is_active" className="font-semibold text-gray-700 cursor-pointer">
                  Aktifkan pertanyaan ini
                </label>
              </div>

              <div className="flex gap-4 pt-4 border-t-2 border-gray-200">
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-green-500 text-white font-bold rounded-xl hover:bg-green-600 hover:shadow-lg transition-all duration-300"
                >
                  <Save size={20} />
                  Simpan Pertanyaan
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 py-3 bg-gray-300 text-gray-700 font-bold rounded-xl hover:bg-gray-400 transition-all duration-300"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div>
            <div className="mb-6 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <button
                  onClick={() => setIsAdding(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-bold rounded-full hover:shadow-lg transition-all duration-300 hover:scale-105"
                >
                  <Plus size={22} />
                  Tambah Pertanyaan Baru
                </button>

                <div className="flex items-center gap-4 bg-white rounded-full px-6 py-3 shadow-lg">
                  <div className="flex items-center gap-2">
                    <Shuffle size={20} className="text-gray-600" />
                    <span className="font-bold text-gray-700">Mode Acak</span>
                  </div>
                  <button
                    onClick={toggleShuffleMode}
                    className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors duration-300 ${
                      shuffleMode ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                    title={shuffleMode ? 'Klik untuk menonaktifkan shuffle' : 'Klik untuk mengaktifkan shuffle'}
                  >
                    <span
                      className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-transform duration-300 ${
                        shuffleMode ? 'translate-x-7' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span className={`text-sm font-bold ${shuffleMode ? 'text-green-600' : 'text-gray-500'}`}>
                    {shuffleMode ? 'ON' : 'OFF'}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setShowFeedbackSettings(true)}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-full hover:shadow-lg transition-all duration-300 hover:scale-105 w-fit"
              >
                <Volume2 size={22} />
                Atur Suara Feedback
              </button>
            </div>

            {questions.length === 0 ? (
              <div className="bg-white rounded-3xl shadow-xl p-8 sm:p-12 text-center">
                <div className="text-6xl mb-4">📝</div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Belum Ada Pertanyaan</h3>
                <p className="text-gray-600 mb-6">Mulai dengan menambahkan pertanyaan kuis baru</p>
                <button
                  onClick={() => setIsAdding(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 text-white font-bold rounded-full hover:bg-blue-600 transition-all duration-300"
                >
                  <Plus size={20} />
                  Tambah Pertanyaan
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {questions.map((question) => (
                  <div
                    key={question.id}
                    className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6"
                  >
                    <div className="flex flex-col sm:flex-row gap-6">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-2xl font-bold text-gray-900">{question.name}</h3>
                            <p className="text-sm text-gray-500 mt-1">Urutan: {question.order}</p>
                          </div>
                          <span
                            className={`px-4 py-2 rounded-full text-sm font-bold ${
                              question.is_active
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {question.is_active ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </div>

                        <div className="space-y-3 mb-4">
                          <div className="flex items-center gap-3 text-gray-700">
                            <Music size={18} className="text-blue-500 flex-shrink-0" />
                            <span className="text-sm truncate">{question.sound_url}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-gray-50 rounded-lg p-3 border-2 border-gray-200">
                            <div className="flex items-center gap-2 mb-2">
                              <ImageIcon size={16} className="text-gray-600" />
                              <span className="text-xs font-semibold text-gray-600">Pilihan 1</span>
                              {question.image_1_correct && (
                                <span className="ml-auto px-2 py-1 bg-green-100 text-green-700 text-xs rounded font-bold">
                                  Benar
                                </span>
                              )}
                            </div>
                            {question.image_1_url && (
                              <img
                                src={question.image_1_url}
                                alt="Image 1"
                                className="w-full h-24 object-cover rounded"
                              />
                            )}
                          </div>

                          <div className="bg-gray-50 rounded-lg p-3 border-2 border-gray-200">
                            <div className="flex items-center gap-2 mb-2">
                              <ImageIcon size={16} className="text-gray-600" />
                              <span className="text-xs font-semibold text-gray-600">Pilihan 2</span>
                              {question.image_2_correct && (
                                <span className="ml-auto px-2 py-1 bg-green-100 text-green-700 text-xs rounded font-bold">
                                  Benar
                                </span>
                              )}
                            </div>
                            {question.image_2_url && (
                              <img
                                src={question.image_2_url}
                                alt="Image 2"
                                className="w-full h-24 object-cover rounded"
                              />
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-row sm:flex-col gap-2 sm:w-24">
                        <button
                          onClick={() => handleEdit(question)}
                          className="flex-1 sm:flex-none flex items-center justify-center gap-2 p-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300 font-semibold"
                          title="Edit pertanyaan"
                        >
                          <Edit2 size={18} />
                          <span className="sm:hidden">Edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(question.id)}
                          className="flex-1 sm:flex-none flex items-center justify-center gap-2 p-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all duration-300 font-semibold"
                          title="Hapus pertanyaan"
                        >
                          <Trash2 size={18} />
                          <span className="sm:hidden">Hapus</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {showFeedbackSettings && (
          <FeedbackSoundsSettings onClose={() => setShowFeedbackSettings(false)} />
        )}
      </div>
    </div>
  );
}
