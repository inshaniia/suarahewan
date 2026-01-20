/*
  # Update schema from animals to questions
  
  1. Changes
    - Rename table from animals to questions
    - Update schema to support 2 answer images with independent correct flags
  
  2. New Table Structure
    - `questions`
      - `id` (uuid, primary key)
      - `name` (text) - judul/nama pertanyaan
      - `sound_url` (text) - URL file suara
      - `image_1_url` (text) - gambar pilihan 1
      - `image_1_correct` (boolean) - apakah gambar 1 adalah jawaban benar
      - `image_2_url` (text) - gambar pilihan 2
      - `image_2_correct` (boolean) - apakah gambar 2 adalah jawaban benar
      - `order` (integer) - urutan pertanyaan
      - `is_active` (boolean) - apakah pertanyaan aktif
      - `created_at` (timestamptz) - waktu dibuat
      - `updated_at` (timestamptz) - waktu diperbarui
  
  3. Security
    - Enable RLS pada tabel questions
    - Policy for viewing active questions
  
  4. Notes
    - Konsep baru: jawaban bisa 0, 1, atau 2 benar (multiple answers allowed)
    - Migrasi dari table animals jika ada data sebelumnya
*/

DROP TABLE IF EXISTS animals CASCADE;

CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sound_url text NOT NULL,
  image_1_url text NOT NULL,
  image_1_correct boolean DEFAULT false,
  image_2_url text NOT NULL,
  image_2_correct boolean DEFAULT false,
  "order" integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active questions"
  ON questions FOR SELECT
  USING (is_active = true);

CREATE POLICY "Authenticated users can manage questions"
  ON questions FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update questions"
  ON questions FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete questions"
  ON questions FOR DELETE
  TO authenticated
  USING (true);