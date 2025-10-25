/*
  # AI Assistant Database Schema

  ## Overview
  Creates tables for storing email drafts, messages, command history, and application shortcuts.

  ## New Tables
  
  ### `email_drafts`
  - `id` (uuid, primary key) - Unique identifier for each draft
  - `recipient` (text) - Email recipient address
  - `subject` (text) - Email subject line
  - `body` (text) - Email content
  - `status` (text) - Draft status (draft, sent, discarded)
  - `created_at` (timestamptz) - Timestamp when draft was created
  - `updated_at` (timestamptz) - Timestamp when draft was last updated

  ### `messages`
  - `id` (uuid, primary key) - Unique identifier for each message
  - `recipient` (text) - Message recipient
  - `content` (text) - Message content
  - `platform` (text) - Platform/app for message (SMS, WhatsApp, Slack, etc.)
  - `status` (text) - Message status (draft, sent, failed)
  - `created_at` (timestamptz) - Timestamp when message was created

  ### `command_history`
  - `id` (uuid, primary key) - Unique identifier for each command
  - `command` (text) - The command text
  - `action_type` (text) - Type of action (email, message, app_launch, etc.)
  - `success` (boolean) - Whether command executed successfully
  - `details` (jsonb) - Additional command details
  - `executed_at` (timestamptz) - Timestamp when command was executed

  ### `app_shortcuts`
  - `id` (uuid, primary key) - Unique identifier for each shortcut
  - `app_name` (text) - Application name
  - `command_alias` (text[]) - Array of voice commands to trigger app
  - `launch_command` (text) - System command to launch app
  - `platform` (text) - Operating system (windows, macos, linux)
  - `is_active` (boolean) - Whether shortcut is enabled
  - `created_at` (timestamptz) - Timestamp when shortcut was created

  ## Security
  - Enable RLS on all tables
  - No authentication required for this personal assistant (single user)
  - Policies allow full access for local usage
*/

-- Create email_drafts table
CREATE TABLE IF NOT EXISTS email_drafts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  status text DEFAULT 'draft',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient text NOT NULL,
  content text NOT NULL,
  platform text DEFAULT 'SMS',
  status text DEFAULT 'draft',
  created_at timestamptz DEFAULT now()
);

-- Create command_history table
CREATE TABLE IF NOT EXISTS command_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  command text NOT NULL,
  action_type text NOT NULL,
  success boolean DEFAULT true,
  details jsonb DEFAULT '{}',
  executed_at timestamptz DEFAULT now()
);

-- Create app_shortcuts table
CREATE TABLE IF NOT EXISTS app_shortcuts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  app_name text NOT NULL,
  command_alias text[] NOT NULL,
  launch_command text NOT NULL,
  platform text NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE email_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE command_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_shortcuts ENABLE ROW LEVEL SECURITY;

-- Create policies for full access (single user personal assistant)
CREATE POLICY "Allow all operations on email_drafts"
  ON email_drafts
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on messages"
  ON messages
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on command_history"
  ON command_history
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on app_shortcuts"
  ON app_shortcuts
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Insert some default app shortcuts
INSERT INTO app_shortcuts (app_name, command_alias, launch_command, platform) VALUES
  ('Chrome', ARRAY['chrome', 'browser', 'google chrome'], 'google-chrome', 'linux'),
  ('Chrome', ARRAY['chrome', 'browser', 'google chrome'], 'open -a "Google Chrome"', 'macos'),
  ('Chrome', ARRAY['chrome', 'browser', 'google chrome'], 'start chrome', 'windows'),
  ('VS Code', ARRAY['vscode', 'code', 'visual studio code'], 'code', 'linux'),
  ('VS Code', ARRAY['vscode', 'code', 'visual studio code'], 'open -a "Visual Studio Code"', 'macos'),
  ('VS Code', ARRAY['vscode', 'code', 'visual studio code'], 'code', 'windows'),
  ('Spotify', ARRAY['spotify', 'music'], 'spotify', 'linux'),
  ('Spotify', ARRAY['spotify', 'music'], 'open -a "Spotify"', 'macos'),
  ('Spotify', ARRAY['spotify', 'music'], 'start spotify:', 'windows')
ON CONFLICT DO NOTHING;