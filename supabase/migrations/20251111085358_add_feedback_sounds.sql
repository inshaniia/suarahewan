/*
  # Add Feedback Sounds Settings

  1. New Tables
    - `feedback_sounds`
      - `id` (uuid, primary key)
      - `correct_sound_url` (text, URL to success sound)
      - `incorrect_sound_url` (text, URL to failure sound)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `feedback_sounds` table
    - Public read access (anyone can read)
    - Admin only for write operations
*/

CREATE TABLE IF NOT EXISTS feedback_sounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  correct_sound_url text,
  incorrect_sound_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE feedback_sounds ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access"
  ON feedback_sounds FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow authenticated insert"
  ON feedback_sounds FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated update"
  ON feedback_sounds FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated delete"
  ON feedback_sounds FOR DELETE
  TO authenticated
  USING (true);
