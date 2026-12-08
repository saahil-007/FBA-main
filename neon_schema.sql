-- ============================================
-- NEON POSTGRES SCHEMA FOR FBA (Migrated from Supabase)
-- ============================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 0. Users (replaces Supabase auth.users)
CREATE TABLE IF NOT EXISTS users (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  email text UNIQUE NOT NULL,
  password_hash text,
  full_name text,
  role text DEFAULT 'teacher',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 1. Branches
CREATE TABLE IF NOT EXISTS branches (
  name text PRIMARY KEY
);

-- 2. Academic Years
CREATE TABLE IF NOT EXISTS academic_years (
  name text PRIMARY KEY
);

-- 3. Divisions
CREATE TABLE IF NOT EXISTS divisions (
  name text PRIMARY KEY
);

-- 4. Classrooms
CREATE TABLE IF NOT EXISTS classrooms (
  room_no text PRIMARY KEY,
  latitude decimal(10, 8),
  longitude decimal(11, 8)
);

-- 5. Subjects
CREATE TABLE IF NOT EXISTS subjects (
  code text PRIMARY KEY,
  name text NOT NULL,
  branch text REFERENCES branches(name),
  year text REFERENCES academic_years(name),
  semester text
);

-- 6. Sessions
CREATE TABLE IF NOT EXISTS sessions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  teacher_id uuid REFERENCES users(id),
  branch text,
  year text,
  class_name text,
  division text,
  subject text,
  timing timestamp with time zone,
  status text DEFAULT 'active',
  teacher_signature text,
  start_time text,
  end_time text,
  capture_mode text DEFAULT 'teacher',
  geofence_radius double precision DEFAULT 10,
  teacher_latitude numeric(9, 6),
  teacher_longitude numeric(9, 6),
  location_captured_at timestamp with time zone,
  use_teacher_location boolean DEFAULT true,
  CONSTRAINT check_teacher_latitude CHECK (teacher_latitude IS NULL OR teacher_latitude BETWEEN -90 AND 90),
  CONSTRAINT check_teacher_longitude CHECK (teacher_longitude IS NULL OR teacher_longitude BETWEEN -180 AND 180)
);

-- 7. Students
CREATE TABLE IF NOT EXISTS students (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  name text NOT NULL,
  roll_no text NOT NULL,
  branch text,
  year text,
  division text,
  face_descriptor text,
  batch text
);

-- 8. Attendance Records
CREATE TABLE IF NOT EXISTS attendance_records (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  session_id uuid REFERENCES sessions(id) ON DELETE CASCADE,
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  timestamp timestamp with time zone DEFAULT timezone('utc'::text, now()),
  liveness_verified boolean DEFAULT false,
  location_verified boolean DEFAULT false,
  student_latitude decimal(10, 8),
  student_longitude decimal(11, 8),
  distance_from_classroom decimal(10, 2),
  verification_method text DEFAULT 'manual',
  ip_address text,
  CONSTRAINT unique_session_student UNIQUE(session_id, student_id),
  CONSTRAINT unique_session_ip UNIQUE(session_id, ip_address)
);

-- 9. Indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_sessions_capture_mode ON sessions(capture_mode);
CREATE INDEX IF NOT EXISTS idx_sessions_teacher ON sessions(teacher_id);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status);
CREATE INDEX IF NOT EXISTS idx_sessions_teacher_location ON sessions(teacher_latitude, teacher_longitude);
CREATE INDEX IF NOT EXISTS idx_attendance_liveness ON attendance_records(liveness_verified);
CREATE INDEX IF NOT EXISTS idx_attendance_location ON attendance_records(location_verified);
CREATE INDEX IF NOT EXISTS idx_attendance_method ON attendance_records(verification_method);
CREATE INDEX IF NOT EXISTS idx_attendance_session ON attendance_records(session_id);
CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance_records(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_ip_session ON attendance_records(session_id, ip_address);
CREATE INDEX IF NOT EXISTS idx_students_roll ON students(roll_no);
CREATE INDEX IF NOT EXISTS idx_students_class ON students(branch, year, division);
