-- ==============================================================================
-- CƠ SỞ DỮ LIỆU POSTGRESQL CHO HỆ THỐNG TRÒ CHƠI HỌC TẬP MÔN VẬT LÍ THPT
-- (BỘ SÁCH GIÁO KHOA "KẾT NỐI TRI THỨC VỚI CUỘC SỐNG" - KHỐI 10, 11, 12)
-- ==============================================================================

-- 1. BẬT TIỆN ÍCH MỞ RỘNG
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMS
CREATE TYPE user_role AS ENUM ('admin', 'teacher', 'student');
CREATE TYPE game_type_enum AS ENUM ('multiple_choice', 'true_false', 'matching', 'mixed');
CREATE TYPE material_type_enum AS ENUM ('pdf', 'video', 'phet', 'doc', 'slides');
CREATE TYPE question_difficulty AS ENUM ('easy', 'medium', 'hard');

-- 3. BẢNG HỒ SƠ NGƯỜI DÙNG (PROFILES - KẾT NỐI VỚI AUTH.USERS)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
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
    uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    author_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. BẢNG LỚP HỌC (CLASSES)
CREATE TABLE IF NOT EXISTS public.classes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    grade INT NOT NULL REFERENCES public.grades(grade_level) ON DELETE CASCADE,
    class_code TEXT NOT NULL UNIQUE,
    teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    teacher_name TEXT,
    academic_year TEXT NOT NULL DEFAULT '2026-2027',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. BẢNG THÀNH VIÊN LỚP HỌC (CLASS MEMBERS)
CREATE TABLE IF NOT EXISTS public.class_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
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
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. BẢNG NGÂN HÀNG CÂU HỎI 3 DẠNG (QUESTIONS)
CREATE TABLE IF NOT EXISTS public.questions (
    id TEXT PRIMARY KEY,
    lesson_id TEXT REFERENCES public.lessons(id) ON DELETE CASCADE,
    grade INT NOT NULL REFERENCES public.grades(grade_level) ON DELETE CASCADE,
    question_type game_type_enum NOT NULL DEFAULT 'multiple_choice',
    content TEXT NOT NULL,
    options JSONB, -- Dành cho trắc nghiệm 4 đáp án
    statements JSONB, -- Dành cho câu hỏi Đúng/Sai 4 ý a-b-c-d
    pairs JSONB, -- Dành cho trò chơi Nối từ / Ghép cặp
    correct_answer TEXT,
    explanation TEXT,
    difficulty question_difficulty NOT NULL DEFAULT 'medium',
    points INT NOT NULL DEFAULT 10,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. BẢNG GIAO BÀI TRÒ CHƠI CHO LỚP (GAME ASSIGNMENTS)
CREATE TABLE IF NOT EXISTS public.game_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    game_id TEXT NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    due_date TIMESTAMPTZ,
    max_attempts INT DEFAULT 3,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. BẢNG LỊCH SỬ CHƠI & BẢNG ĐIỂM HỌC SINH (GAME SESSIONS)
CREATE TABLE IF NOT EXISTS public.game_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    game_id TEXT NOT NULL,
    game_title TEXT NOT NULL,
    game_type game_type_enum NOT NULL,
    lesson_id TEXT,
    grade INT NOT NULL,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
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
-- 14. THIẾT LẬP BẢO MẬT HÀNG (ROW LEVEL SECURITY - RLS)
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_sessions ENABLE ROW LEVEL SECURITY;

-- Policy xem công khai cho nội dung học tập
CREATE POLICY "Public Read Grades" ON public.grades FOR SELECT USING (true);
CREATE POLICY "Public Read Chapters" ON public.chapters FOR SELECT USING (true);
CREATE POLICY "Public Read Lessons" ON public.lessons FOR SELECT USING (true);
CREATE POLICY "Public Read Materials" ON public.learning_materials FOR SELECT USING (true);
CREATE POLICY "Public Read Games" ON public.games FOR SELECT USING (true);
CREATE POLICY "Public Read Questions" ON public.questions FOR SELECT USING (true);

-- Policy xem hồ sơ cá nhân
CREATE POLICY "Users can read all profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Policy lớp học: Giáo viên tạo và quản lý lớp của mình, Học sinh xem lớp mình tham gia
CREATE POLICY "Teachers can manage classes" ON public.classes FOR ALL USING (auth.uid() = teacher_id);
CREATE POLICY "Students can view classes" ON public.classes FOR SELECT USING (true);

-- Policy kết quả làm bài: Người dùng xem và lưu kết quả của mình
CREATE POLICY "Users can view sessions" ON public.game_sessions FOR SELECT USING (true);
CREATE POLICY "Users can insert own session" ON public.game_sessions FOR INSERT WITH CHECK (auth.uid() = student_id);

-- ==============================================================================
-- 15. TRIGGER TỰ ĐỘNG TẠO PROFILE KHI ĐĂNG KÝ AUTH
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, role, grade, school)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'student'::user_role),
        COALESCE((NEW.raw_user_meta_data->>'grade')::int, 11),
        COALESCE(NEW.raw_user_meta_data->>'school', 'THPT')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
