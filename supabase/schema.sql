-- ==============================================================================
-- CƠ SỞ DỮ LIỆU POSTGRESQL CHO HỆ THỐNG TRÒ CHƠI HỌC TẬP MÔN VẬT LÍ THPT
-- (BỘ SÁCH GIÁO KHOA "KẾT NỐI TRI THỨC VỚI CUỘC SỐNG" - KHỐI 10, 11, 12)
-- PHÂN QUYỀN ĐỘC QUYỀN QUẢN TRỊ VIÊN: thuyquynhthptnh@gmail.com
-- ==============================================================================

-- 1. BẬT TIỆN ÍCH MỞ RỘNG
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMS
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('admin', 'teacher', 'student');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE game_type_enum AS ENUM ('multiple_choice', 'true_false', 'matching', 'mixed');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE material_type_enum AS ENUM ('pdf', 'video', 'phet', 'doc', 'slides');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE question_difficulty AS ENUM ('easy', 'medium', 'hard');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- 3. BẢNG HỒ SƠ NGƯỜI DÙNG (PROFILES - KẾT NỐI VỚI AUTH.USERS)
CREATE TABLE IF NOT EXISTS public.profiles (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'student',
    avatar_url TEXT,
    school TEXT DEFAULT 'THPT',
    grade INT CHECK (grade IN (10, 11, 12)),
    phone TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. BẢNG KHỐI LỚP (GRADES)
CREATE TABLE IF NOT EXISTS public.grades (
    grade_level INT PRIMARY KEY CHECK (grade_level IN (10, 11, 12)),
    title TEXT NOT NULL,
    description TEXT
);

-- 5. BẢNG CHƯƠNG HỌC (CHAPTERS)
CREATE TABLE IF NOT EXISTS public.chapters (
    id TEXT PRIMARY KEY,
    grade INT NOT NULL REFERENCES public.grades(grade_level) ON DELETE CASCADE,
    chapter_number INT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. BẢNG BÀI HỌC (LESSONS)
CREATE TABLE IF NOT EXISTS public.lessons (
    id TEXT PRIMARY KEY,
    chapter_id TEXT NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
    grade INT NOT NULL REFERENCES public.grades(grade_level) ON DELETE CASCADE,
    lesson_number INT NOT NULL,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    key_formulas JSONB DEFAULT '[]'::jsonb,
    objectives JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. BẢNG HỌC LIỆU SỐ & THÍ NGHIỆM ẢO PHET (LEARNING MATERIALS)
CREATE TABLE IF NOT EXISTS public.learning_materials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lesson_id TEXT NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
    grade INT NOT NULL REFERENCES public.grades(grade_level) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    material_type material_type_enum NOT NULL DEFAULT 'phet',
    url TEXT NOT NULL,
    file_name TEXT,
    file_size TEXT,
    uploaded_by TEXT REFERENCES public.profiles(id) ON DELETE SET NULL,
    author_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. BẢNG LỚP HỌC (CLASSES)
CREATE TABLE IF NOT EXISTS public.classes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    grade INT NOT NULL REFERENCES public.grades(grade_level) ON DELETE CASCADE,
    class_code TEXT NOT NULL UNIQUE,
    teacher_id TEXT NOT NULL,
    teacher_name TEXT,
    academic_year TEXT NOT NULL DEFAULT '2026-2027',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. BẢNG THÀNH VIÊN LỚP HỌC (CLASS MEMBERS)
CREATE TABLE IF NOT EXISTS public.class_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    student_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status TEXT NOT NULL DEFAULT 'active',
    UNIQUE(class_id, student_id)
);

-- 10. BẢNG BỘ TRÒ CHƠI / ĐỀ LUYỆN TẬP (GAMES)
CREATE TABLE IF NOT EXISTS public.games (
    id TEXT PRIMARY KEY,
    lesson_id TEXT REFERENCES public.lessons(id) ON DELETE SET NULL,
    grade INT NOT NULL REFERENCES public.grades(grade_level) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    game_type game_type_enum NOT NULL DEFAULT 'multiple_choice',
    time_limit_seconds INT NOT NULL DEFAULT 600,
    passing_score INT NOT NULL DEFAULT 60,
    created_by TEXT REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. BẢNG NGÂN HÀNG CÂU HỎI 3 DẠNG (QUESTIONS)
CREATE TABLE IF NOT EXISTS public.questions (
    id TEXT PRIMARY KEY,
    lesson_id TEXT REFERENCES public.lessons(id) ON DELETE CASCADE,
    grade INT NOT NULL REFERENCES public.grades(grade_level) ON DELETE CASCADE,
    question_type game_type_enum NOT NULL DEFAULT 'multiple_choice',
    content TEXT NOT NULL,
    options JSONB,
    statements JSONB,
    pairs JSONB,
    correct_answer TEXT,
    explanation TEXT,
    difficulty question_difficulty NOT NULL DEFAULT 'medium',
    points INT NOT NULL DEFAULT 10,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. BẢNG LỊCH SỬ CHƠI & BẢNG ĐIỂM HỌC SINH (GAME SESSIONS)
CREATE TABLE IF NOT EXISTS public.game_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    game_id TEXT NOT NULL,
    game_title TEXT NOT NULL,
    game_type game_type_enum NOT NULL,
    lesson_id TEXT,
    grade INT NOT NULL,
    student_id TEXT NOT NULL,
    student_name TEXT NOT NULL,
    score INT NOT NULL DEFAULT 0,
    max_score INT NOT NULL DEFAULT 100,
    accuracy INT NOT NULL DEFAULT 0,
    time_spent_seconds INT NOT NULL DEFAULT 0,
    streak_record INT NOT NULL DEFAULT 0,
    answers_detail JSONB DEFAULT '{}'::jsonb,
    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- 13. THIẾT LẬP BẢO MẬT HÀNG (ROW LEVEL SECURITY - RLS)
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public Read All" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Public Insert All" ON public.profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Update All" ON public.profiles FOR UPDATE USING (true);

CREATE POLICY "Public Classes Read" ON public.classes FOR SELECT USING (true);
CREATE POLICY "Public Classes Insert" ON public.classes FOR INSERT WITH CHECK (true);

CREATE POLICY "Public Materials Read" ON public.learning_materials FOR SELECT USING (true);
CREATE POLICY "Public Materials Insert" ON public.learning_materials FOR INSERT WITH CHECK (true);

CREATE POLICY "Public Sessions Read" ON public.game_sessions FOR SELECT USING (true);
CREATE POLICY "Public Sessions Insert" ON public.game_sessions FOR INSERT WITH CHECK (true);

-- ==============================================================================
-- 14. TRIGGER TỰ ĐỘNG PHÂN QUYỀN ĐỘC QUYỀN CHO thuyquynhthptnh@gmail.com
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    user_role_assigned user_role;
BEGIN
    -- CHỈ DUY NHẤT thuyquynhthptnh@gmail.com MỚI ĐƯỢC LÀ ADMIN
    IF LOWER(NEW.email) = 'thuyquynhthptnh@gmail.com' THEN
        user_role_assigned := 'admin'::user_role;
    ELSE
        user_role_assigned := COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'student'::user_role);
        IF user_role_assigned = 'admin'::user_role THEN
            user_role_assigned := 'student'::user_role;
        END IF;
    END IF;

    INSERT INTO public.profiles (id, email, full_name, role, grade, school)
    VALUES (
        NEW.id::text,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        user_role_assigned,
        COALESCE((NEW.raw_user_meta_data->>'grade')::int, 11),
        COALESCE(NEW.raw_user_meta_data->>'school', 'THPT')
    )
    ON CONFLICT (id) DO UPDATE SET
        role = EXCLUDED.role,
        full_name = EXCLUDED.full_name;
        
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- NẠP TÀI KHOẢN QUẢN TRỊ VIÊN MẶC ĐỊNH
INSERT INTO public.profiles (id, email, full_name, role, school)
VALUES (
    'user-admin-thuyquynh',
    'thuyquynhthptnh@gmail.com',
    'Cô Triệu Thúy Quỳnh (Quản Trị Viên)',
    'admin',
    'THPT'
)
ON CONFLICT (id) DO UPDATE SET
    role = 'admin',
    email = 'thuyquynhthptnh@gmail.com';
