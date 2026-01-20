import { useState, useEffect } from 'react';
import { Save, X, Music } from 'lucide-react';
import { supabase, FeedbackSounds } from '../lib/supabase';

interface FeedbackSoundsSettingsProps {
  onClose: () => void;
}

export default function FeedbackSoundsSettings({ onClose }: FeedbackSoundsSettingsProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState<Partial<FeedbackSounds>>({
    correct_sound_url: '',
    incorrect_sound_url: '',
  });

  useEffect(() => {
    loadFeedbackSounds();
  }, []);

  async function loadFeedbackSounds() {
    try {
      const { data, error: err } = await supabase
        .from('feedback_sounds')
        .select('*')
        .maybeSingle();

      if (err) throw err;

      if (data) {
        setFormData(data);
      }
    } catch (err) {
      setError('Gagal memuat pengaturan suara');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!formData.correct_sound_url || !formData.incorrect_sound_url) {
      setError('Semua field harus diisi');
      return;
    }

    setSaving(true);
    try {
      const { data: existing } = await supabase
        .from('feedback_sounds')
        .select('id')
        .maybeSingle();

      if (existing) {
        const { error: err } = await supabase
          .from('feedback_sounds')
          .update({
            correct_sound_url: formData.correct_sound_url,
            incorrect_sound_url: formData.incorrect_sound_url,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);

        if (err) throw err;
      } else {
        const { error: err } = await supabase.from('feedback_sounds').insert([formData]);

        if (err) throw err;
      }

      setSuccess('Pengaturan suara berhasil disimpan');
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      setError('Gagal menyimpan pengaturan suara');
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-lg w-full">
          <div className="flex justify-center">
            <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-500 animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900">Atur Suara Feedback</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border-2 border-red-200 rounded-2xl text-red-700 font-semibold">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-4 bg-green-50 border-2 border-green-200 rounded-2xl text-green-700 font-semibold">
            {success}
          </div>
        )}

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Link Suara untuk Jawaban BENAR
            </label>
            <div className="space-y-2">
              <input
                type="url"
                value={formData.correct_sound_url || ''}
                onChange={(e) =>
                  setFormData({ ...formData, correct_sound_url: e.target.value })
                }
                placeholder="https://example.com/success.mp3"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors text-sm"
              />
              {formData.correct_sound_url && (
                <button
                  type="button"
                  onClick={() => {
                    const audio = new Audio(formData.correct_sound_url);
                    audio.play();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-semibold"
                >
                  <Music size={18} />
                  Test Suara Benar
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Link Suara untuk Jawaban SALAH
            </label>
            <div className="space-y-2">
              <input
                type="url"
                value={formData.incorrect_sound_url || ''}
                onChange={(e) =>
                  setFormData({ ...formData, incorrect_sound_url: e.target.value })
                }
                placeholder="https://example.com/fail.mp3"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors text-sm"
              />
              {formData.incorrect_sound_url && (
                <button
                  type="button"
                  onClick={() => {
                    const audio = new Audio(formData.incorrect_sound_url);
                    audio.play();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-semibold"
                >
                  <Music size={18} />
                  Test Suara Salah
                </button>
              )}
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t-2 border-gray-200">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-green-500 text-white font-bold rounded-xl hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
            >
              <Save size={20} />
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-3 bg-gray-300 text-gray-700 font-bold rounded-xl hover:bg-gray-400 transition-all duration-300"
            >
              Batal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
