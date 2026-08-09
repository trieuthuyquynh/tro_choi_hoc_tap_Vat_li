import { createClient } from '@supabase/supabase-js';
import { UserProfile, GameSession, ClassRoom, LearningMaterial } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.includes('.supabase.co') &&
  !supabaseUrl.includes('your-project-ref')
);

// Khởi tạo Supabase Client chính thức
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

// ==============================================================================
// ĐỒNG BỘ DỮ LIỆU ĐÁM MÂY SUPABASE VÀ BỘ NHỚ CỤC BỘ (SMART HYBRID PERSISTENCE)
// ==============================================================================

const STORAGE_KEYS = {
  CURRENT_USER: 'phys_current_user',
  ALL_USERS: 'phys_all_users',
  GAME_SESSIONS: 'phys_game_sessions',
  CLASSES: 'phys_classes',
  MATERIALS: 'phys_materials',
  CUSTOM_QUESTIONS: 'phys_custom_questions'
};

const INITIAL_DEMO_USERS: UserProfile[] = [
  {
    id: 'user-admin-01',
    email: 'admin@vatli.edu.vn',
    full_name: 'Thầy Quản Trị Viên (Admin)',
    role: 'admin',
    school: 'Sở GD&ĐT / THPT Chuyên',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'user-teacher-01',
    email: 'giaovien@vatli.edu.vn',
    full_name: 'Cô Nguyễn Thị Minh (Giáo viên Vật Lí)',
    role: 'teacher',
    school: 'THPT Chu Văn An',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'user-student-01',
    email: 'hocsinh@vatli.edu.vn',
    full_name: 'Trần Quang Dũng (Học sinh 11A1)',
    role: 'student',
    school: 'THPT Chu Văn An',
    grade: 11,
    avatar_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
  }
];

export const dbService = {
  // Lấy người dùng hiện tại
  getCurrentUser(): UserProfile | null {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(INITIAL_DEMO_USERS[2]));
      return INITIAL_DEMO_USERS[2];
    }
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  setCurrentUser(user: UserProfile | null) {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  getAllUsers(): UserProfile[] {
    const raw = localStorage.getItem(STORAGE_KEYS.ALL_USERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.ALL_USERS, JSON.stringify(INITIAL_DEMO_USERS));
      return INITIAL_DEMO_USERS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_DEMO_USERS;
    }
  },

  registerUser(user: Omit<UserProfile, 'id'>): UserProfile {
    const allUsers = this.getAllUsers();
    const newUser: UserProfile = {
      ...user,
      id: 'usr-' + Date.now(),
      created_at: new Date().toISOString()
    };
    allUsers.push(newUser);
    localStorage.setItem(STORAGE_KEYS.ALL_USERS, JSON.stringify(allUsers));
    this.setCurrentUser(newUser);

    // Đồng bộ lên Supabase nếu có kết nối
    if (supabase) {
      supabase.from('profiles').insert([{
        id: newUser.id,
        email: newUser.email,
        full_name: newUser.full_name,
        role: newUser.role,
        school: newUser.school,
        grade: newUser.grade
      }]).then(({ error }) => {
        if (error) console.log('Supabase sync profile info:', error.message);
      });
    }

    return newUser;
  },

  getClasses(): ClassRoom[] {
    const raw = localStorage.getItem(STORAGE_KEYS.CLASSES);
    if (!raw) {
      const initialClasses: ClassRoom[] = [
        {
          id: 'cls-10a1',
          name: 'Lớp 10A1 - Vật Lí Khám Phá',
          grade: 10,
          class_code: 'PHYS-10A1-KNTT',
          teacher_id: 'user-teacher-01',
          teacher_name: 'Cô Nguyễn Thị Minh',
          academic_year: '2026-2027',
          student_count: 38,
          created_at: '2026-08-01'
        },
        {
          id: 'cls-11a1',
          name: 'Lớp 11A1 - Chuyên Đề Dao Động & Sóng',
          grade: 11,
          class_code: 'PHYS-11A1-CHUYEN',
          teacher_id: 'user-teacher-01',
          teacher_name: 'Cô Nguyễn Thị Minh',
          academic_year: '2026-2027',
          student_count: 42,
          created_at: '2026-08-02'
        },
        {
          id: 'cls-12a1',
          name: 'Lớp 12A1 - Luyện Đề Tốt Nghiệp THPT',
          grade: 12,
          class_code: 'PHYS-12A1-ONTHI',
          teacher_id: 'user-teacher-01',
          teacher_name: 'Cô Nguyễn Thị Minh',
          academic_year: '2026-2027',
          student_count: 45,
          created_at: '2026-08-03'
        }
      ];
      localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(initialClasses));
      return initialClasses;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  },

  addClass(newClass: Omit<ClassRoom, 'id' | 'created_at'>): ClassRoom {
    const classes = this.getClasses();
    const created: ClassRoom = {
      ...newClass,
      id: 'cls-' + Date.now(),
      created_at: new Date().toISOString(),
      student_count: 1
    };
    classes.push(created);
    localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));

    // Đồng bộ lên Supabase
    if (supabase) {
      supabase.from('classes').insert([{
        name: created.name,
        grade: created.grade,
        class_code: created.class_code,
        teacher_id: created.teacher_id,
        teacher_name: created.teacher_name,
        academic_year: created.academic_year
      }]).then(({ error }) => {
        if (error) console.log('Supabase sync class info:', error.message);
      });
    }

    return created;
  },

  saveGameSession(session: Omit<GameSession, 'id' | 'completed_at'>): GameSession {
    const raw = localStorage.getItem(STORAGE_KEYS.GAME_SESSIONS);
    const sessions: GameSession[] = raw ? JSON.parse(raw) : [];
    const newSession: GameSession = {
      ...session,
      id: 'ses-' + Date.now(),
      completed_at: new Date().toISOString()
    };
    sessions.unshift(newSession);
    localStorage.setItem(STORAGE_KEYS.GAME_SESSIONS, JSON.stringify(sessions));

    // Đồng bộ điểm và kết quả lên Supabase
    if (supabase) {
      supabase.from('game_sessions').insert([{
        game_id: newSession.game_id,
        game_title: newSession.game_title,
        game_type: newSession.game_type,
        lesson_id: newSession.lesson_id,
        grade: newSession.grade,
        student_id: newSession.student_id,
        student_name: newSession.student_name,
        score: newSession.score,
        max_score: newSession.max_score,
        accuracy: newSession.accuracy,
        time_spent_seconds: newSession.time_spent_seconds,
        streak_record: newSession.streak_record,
        answers_detail: newSession.answers_detail
      }]).then(({ error }) => {
        if (error) console.log('Supabase sync game session info:', error.message);
      });
    }

    return newSession;
  },

  getGameSessions(studentId?: string): GameSession[] {
    const raw = localStorage.getItem(STORAGE_KEYS.GAME_SESSIONS);
    if (!raw) return [];
    try {
      const all: GameSession[] = JSON.parse(raw);
      if (studentId) {
        return all.filter(s => s.student_id === studentId);
      }
      return all;
    } catch {
      return [];
    }
  },

  getUploadedMaterials(): LearningMaterial[] {
    const raw = localStorage.getItem(STORAGE_KEYS.MATERIALS);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  },

  addMaterial(mat: Omit<LearningMaterial, 'id' | 'created_at'>): LearningMaterial {
    const mats = this.getUploadedMaterials();
    const newMat: LearningMaterial = {
      ...mat,
      id: 'mat-user-' + Date.now(),
      created_at: new Date().toISOString()
    };
    mats.unshift(newMat);
    localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(mats));

    // Đồng bộ lên Supabase
    if (supabase) {
      supabase.from('learning_materials').insert([{
        lesson_id: newMat.lesson_id,
        grade: newMat.grade,
        title: newMat.title,
        description: newMat.description,
        material_type: newMat.material_type,
        url: newMat.url,
        author_name: newMat.author_name,
        file_name: newMat.file_name
      }]).then(({ error }) => {
        if (error) console.log('Supabase sync material info:', error.message);
      });
    }

    return newMat;
  }
};
