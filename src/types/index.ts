// ==============================================================================
// ĐỊNH NGHĨA TOÀN BỘ KIỂU DỮ LIỆU (TYPESCRIPT DATA TYPES)
// HỆ THỐNG TRÒ CHƠI HỌC TẬP VẬT LÍ THPT (KẾT NỐI TRI THỨC VỚI CUỘC SỐNG)
// ==============================================================================

export type UserRole = 'admin' | 'teacher' | 'student';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string;
  school?: string;
  grade?: 10 | 11 | 12;
  phone?: string;
  created_at?: string;
}

export type GradeLevel = 10 | 11 | 12;

export interface Chapter {
  id: string;
  grade: GradeLevel;
  chapter_number: number;
  title: string;
  description: string;
  icon?: string;
  color?: string;
}

export interface Lesson {
  id: string;
  chapter_id: string;
  grade: GradeLevel;
  lesson_number: number;
  title: string;
  summary: string;
  key_formulas: string[]; // Chứa công thức LaTeX
  objectives: string[];
}

export type MaterialType = 'pdf' | 'video' | 'phet' | 'doc' | 'slides';

export interface LearningMaterial {
  id: string;
  lesson_id: string;
  grade: GradeLevel;
  title: string;
  description: string;
  material_type: MaterialType;
  url: string;
  file_name?: string;
  file_size?: string;
  uploaded_by?: string;
  author_name?: string;
  created_at: string;
}

export type QuestionType = 'multiple_choice' | 'true_false' | 'matching';

export interface MultipleChoiceQuestion {
  id: string;
  lesson_id: string;
  chapter_id?: string;
  grade?: GradeLevel;
  question_type: 'multiple_choice';
  content: string; // Hỗ trợ KaTeX $...$
  options: {
    key: 'A' | 'B' | 'C' | 'D';
    text: string; // Hỗ trợ KaTeX
  }[];
  correct_answer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
}

export interface TrueFalseStatement {
  key: 'a' | 'b' | 'c' | 'd';
  text: string;
  is_correct: boolean; // Đúng hay Sai
  explanation?: string;
}

export interface TrueFalseQuestion {
  id: string;
  lesson_id: string;
  chapter_id?: string;
  grade?: GradeLevel;
  question_type: 'true_false';
  context: string; // Nội dung dẫn dắt hoặc hiện tượng vật lí
  statements: TrueFalseStatement[];
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
}

export interface MatchingPair {
  id: string;
  left_text: string; // Đại lượng / Hiện tượng / Khái niệm
  right_text: string; // Đơn vị / Công thức / Bản chất
}

export interface MatchingQuestion {
  id: string;
  lesson_id: string;
  chapter_id?: string;
  grade?: GradeLevel;
  question_type: 'matching';
  title: string;
  description: string;
  pairs: MatchingPair[];
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
}

export type Question = MultipleChoiceQuestion | TrueFalseQuestion | MatchingQuestion;

export interface GameDefinition {
  id: string;
  lesson_id: string;
  grade: GradeLevel;
  title: string;
  description: string;
  game_type: QuestionType | 'mixed';
  time_limit_seconds: number; // Thời gian làm bài (giây)
  passing_score: number;
  question_ids: string[];
  total_questions?: number;
  created_by?: string;
  created_at?: string;
}

export interface ClassRoom {
  id: string;
  name: string; // e.g., "10A1 - THPT Chuyên"
  grade: GradeLevel;
  class_code: string; // e.g., "PHYS-10A1-2026"
  teacher_id: string;
  teacher_name?: string;
  academic_year: string;
  student_count?: number;
  created_at: string;
}

export interface ClassMember {
  id: string;
  class_id: string;
  student_id: string;
  student_name: string;
  student_email: string;
  joined_at: string;
  status: 'active' | 'pending' | 'removed';
}

export interface GameAssignment {
  id: string;
  class_id: string;
  game_id: string;
  title: string;
  due_date: string;
  max_attempts: number;
  created_at: string;
}

export interface GameSession {
  id: string;
  game_id: string;
  game_title: string;
  game_type: QuestionType | 'mixed';
  lesson_id: string;
  grade: GradeLevel;
  student_id: string;
  student_name: string;
  score: number;
  max_score: number;
  accuracy: number; // %
  time_spent_seconds: number;
  streak_record: number;
  answers_detail: Record<string, any>;
  completed_at: string;
}

export interface LeaderboardEntry {
  rank: number;
  student_id: string;
  student_name: string;
  school?: string;
  grade: GradeLevel;
  total_games_played: number;
  total_score: number;
  avg_accuracy: number;
  badges: string[];
}
