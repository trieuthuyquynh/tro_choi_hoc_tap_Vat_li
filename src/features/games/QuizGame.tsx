import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MultipleChoiceQuestion, UserProfile, GradeLevel } from '../../types';
import { MULTIPLE_CHOICE_QUESTIONS, CHAPTERS_DATA, LESSONS_DATA } from '../../data/physicsCurriculumData';
import { PhysicsText } from '../../components/common/Formula';
import { sound } from '../../utils/audio';
import { dbService } from '../../lib/supabase';
import confetti from 'canvas-confetti';
import { 
  Timer, Flame, CheckCircle, XCircle, Award, RotateCcw, ArrowRight, 
  Lightbulb, Zap, HelpCircle, Shuffle, Settings2, Play, Sparkles, 
  SlidersHorizontal, BookOpen, Layers, GraduationCap 
} from 'lucide-react';

interface QuizGameProps {
  selectedGrade: GradeLevel;
  initialChapterId?: string;
  initialLessonId?: string;
  currentUser: UserProfile | null;
  onFinishGame?: () => void;
}

type QuestionCountOption = 5 | 10 | 20 | 'all';

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const QuizGame: React.FC<QuizGameProps> = ({
  selectedGrade,
  initialChapterId,
  initialLessonId,
  currentUser,
  onFinishGame
}) => {
  const [gameState, setGameState] = useState<'setup' | 'playing' | 'gameover'>('setup');

  // Bộ lọc Khối Lớp, Chương, Bài học
  const [currentGrade, setCurrentGrade] = useState<GradeLevel>(selectedGrade);
  const [currentChapterId, setCurrentChapterId] = useState<string>(initialChapterId || 'all');
  const [currentLessonId, setCurrentLessonId] = useState<string>(initialLessonId || 'all');

  // Cấu hình trước khi chơi
  const [questionCount, setQuestionCount] = useState<QuestionCountOption>(10);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [timePerQuestion, setTimePerQuestion] = useState(30);

  // Danh sách câu hỏi hoạt động
  const [activeQuestions, setActiveQuestions] = useState<MultipleChoiceQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [startTime, setStartTime] = useState(Date.now());

  // Danh mục chương & bài theo khối lớp đang chọn
  const availableChapters = useMemo(() => {
    return CHAPTERS_DATA.filter(c => c.grade === currentGrade);
  }, [currentGrade]);

  const availableLessons = useMemo(() => {
    if (currentChapterId === 'all') {
      return LESSONS_DATA.filter(l => l.grade === currentGrade);
    }
    return LESSONS_DATA.filter(l => l.chapter_id === currentChapterId);
  }, [currentGrade, currentChapterId]);

  // Khi đổi khối lớp -> reset chương & bài
  const handleGradeChange = (grade: GradeLevel) => {
    setCurrentGrade(grade);
    setCurrentChapterId('all');
    setCurrentLessonId('all');
    sound.playClick();
  };

  // Khi đổi chương -> reset bài
  const handleChapterChange = (chId: string) => {
    setCurrentChapterId(chId);
    setCurrentLessonId('all');
    sound.playClick();
  };

  // Lọc kho câu hỏi nguồn theo khối lớp / chương / bài học
  const rawPool = useMemo(() => {
    let pool = MULTIPLE_CHOICE_QUESTIONS.filter(q => q.grade === currentGrade || !q.grade);

    if (currentLessonId !== 'all') {
      const byLesson = pool.filter(q => q.lesson_id === currentLessonId);
      if (byLesson.length > 0) return byLesson;
    }

    if (currentChapterId !== 'all') {
      const lessonIdsInChapter = LESSONS_DATA
        .filter(l => l.chapter_id === currentChapterId)
        .map(l => l.id);
      
      const byChapter = pool.filter(q => 
        (q.chapter_id && q.chapter_id === currentChapterId) || 
        lessonIdsInChapter.includes(q.lesson_id)
      );
      if (byChapter.length > 0) return byChapter;
    }

    if (pool.length === 0) pool = MULTIPLE_CHOICE_QUESTIONS;
    return pool;
  }, [currentGrade, currentChapterId, currentLessonId]);

  // Bắt đầu màn chơi mới
  const startNewQuiz = useCallback(() => {
    let pool = [...rawPool];

    if (shuffleQuestions) {
      pool = shuffleArray(pool);
    }

    let selectedCount = pool.length;
    if (questionCount !== 'all') {
      selectedCount = Math.min(questionCount, pool.length);
    }
    let chosen = pool.slice(0, selectedCount);

    if (shuffleOptions) {
      chosen = chosen.map(q => {
        const correctText = q.options.find(opt => opt.key === q.correct_answer)?.text || '';
        const shuffledTexts = shuffleArray(q.options.map(opt => opt.text));
        const keys: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
        
        const newOptions = keys.map((key, idx) => ({
          key,
          text: shuffledTexts[idx]
        }));
        
        const newCorrectKey = newOptions.find(opt => opt.text === correctText)?.key || 'A';
        
        return {
          ...q,
          options: newOptions,
          correct_answer: newCorrectKey
        };
      });
    }

    setActiveQuestions(chosen);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsSubmitted(false);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrectAnswersCount(0);
    setTimeLeft(timePerQuestion);
    setStartTime(Date.now());
    setGameState('playing');
    sound.playClick();
  }, [rawPool, questionCount, shuffleQuestions, shuffleOptions, timePerQuestion]);

  const currentQ: MultipleChoiceQuestion | undefined = activeQuestions[currentIndex];

  // Timer
  useEffect(() => {
    if (gameState !== 'playing' || isSubmitted || !timerEnabled) return;

    if (timeLeft <= 0) {
      setIsSubmitted(true);
      setStreak(0);
      sound.playWrong();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, timeLeft, isSubmitted, timerEnabled]);

  const handleSelectOption = (key: 'A' | 'B' | 'C' | 'D') => {
    if (isSubmitted) return;
    setSelectedOption(key);
    sound.playClick();
  };

  const handleConfirmAnswer = () => {
    if (!selectedOption || isSubmitted || !currentQ) return;

    setIsSubmitted(true);
    const isCorrect = selectedOption === currentQ.correct_answer;

    if (isCorrect) {
      const bonusStreak = (streak + 1) * 2;
      const gained = (currentQ.points || 10) + bonusStreak;
      setScore(prev => prev + gained);
      setCorrectAnswersCount(prev => prev + 1);
      
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak > maxStreak) setMaxStreak(newStreak);

      sound.playCorrect();
      if (newStreak >= 3) {
        sound.playCombo(newStreak);
      }
    } else {
      setStreak(0);
      sound.playWrong();
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < activeQuestions.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
      setTimeLeft(timePerQuestion);
    } else {
      finishGame();
    }
  };

  const finishGame = () => {
    setGameState('gameover');
    sound.playVictory();

    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 }
    });

    const totalQuestions = activeQuestions.length;
    const accuracy = totalQuestions > 0 ? Math.round((correctAnswersCount / totalQuestions) * 100) : 0;
    const timeSpent = Math.round((Date.now() - startTime) / 1000);

    dbService.saveGameSession({
      game_id: 'game-quiz-' + currentGrade,
      game_title: `Đấu Trường Trắc Nghiệm Vật Lí ${currentGrade} (${totalQuestions} câu)`,
      game_type: 'multiple_choice',
      lesson_id: currentLessonId !== 'all' ? currentLessonId : 'all',
      grade: currentGrade,
      student_id: currentUser?.id || 'guest',
      student_name: currentUser?.full_name || 'Học Sinh Ẩn Danh',
      score,
      max_score: totalQuestions * 15,
      accuracy,
      time_spent_seconds: timeSpent,
      streak_record: maxStreak,
      answers_detail: {}
    });
  };

  // ============================================================================
  // GIAO DIỆN 1: CẤU HÌNH TRƯỚC KHI CHƠI (SETUP)
  // ============================================================================
  if (gameState === 'setup') {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in zoom-in-95">
        
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#131E36] to-[#0A101D] border border-cyan-500/30 shadow-2xl space-y-5">
          
          {/* Header info */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold font-display">
              <Sparkles className="w-3.5 h-3.5" />
              ĐẤU TRƯỜNG TRẮC NGHIỆM VẬT LÍ THPT (SGK KẾT NỐI TRI THỨC)
            </div>
            <span className="text-xs text-slate-400 font-medium">
              Câu hỏi khả dụng theo bộ lọc: <strong className="text-cyan-300 font-bold">{rawPool.length} câu</strong>
            </span>
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-display">
              Chọn Phạm Vi Ôn Tập & Cấu Hình Đề Thi
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
              Tùy chọn khối lớp, chương bài học cụ thể để rèn luyện trọng tâm hoặc ôn tập tổng hợp toàn bộ chương trình.
            </p>
          </div>

          {/* BƯỚC 1: CHỌN KHỐI LỚP */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4" /> 1. Chọn Khối Lớp:
            </label>
            <div className="grid grid-cols-3 gap-3">
              {([10, 11, 12] as GradeLevel[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => handleGradeChange(g)}
                  className={`py-3 px-4 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border transition-all ${
                    currentGrade === g
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 border-cyan-400 text-white shadow-lg shadow-cyan-500/25 scale-[1.02]'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span>⚛️</span> Vật Lí Lớp {g}
                </button>
              ))}
            </div>
          </div>

          {/* BƯỚC 2: CHỌN CHƯƠNG HỌC */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4" /> 2. Chọn Chương Học (Phạm vi kiến thức):
            </label>
            <select
              value={currentChapterId}
              onChange={(e) => handleChapterChange(e.target.value)}
              className="w-full p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-200 text-xs sm:text-sm font-medium focus:outline-none focus:border-cyan-500 transition-colors"
            >
              <option value="all">🌟 Tất Cả Các Chương — Khối {currentGrade} (Ôn tập tổng hợp)</option>
              {availableChapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Chương {ch.chapter_number}: {ch.title}
                </option>
              ))}
            </select>
          </div>

          {/* BƯỚC 3: CHỌN BÀI HỌC CỤ THỂ */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" /> 3. Chọn Bài Học Cụ Thể (Tùy chọn):
            </label>
            <select
              value={currentLessonId}
              onChange={(e) => {
                setCurrentLessonId(e.target.value);
                sound.playClick();
              }}
              className="w-full p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-200 text-xs sm:text-sm font-medium focus:outline-none focus:border-cyan-500 transition-colors"
            >
              <option value="all">
                {currentChapterId === 'all' 
                  ? '📑 Tất Cả Các Bài Học trong Khối ' + currentGrade 
                  : '📑 Tất Cả Các Bài trong Chương đang chọn'}
              </option>
              {availableLessons.map((les) => (
                <option key={les.id} value={les.id}>
                  Bài {les.lesson_number}: {les.title}
                </option>
              ))}
            </select>
          </div>

          {/* BƯỚC 4: CHỌN SỐ LƯỢNG CÂU HỎI */}
          <div className="space-y-3 pt-3 border-t border-slate-800/80">
            <label className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4" /> 4. Chọn Số Lượng Câu Hỏi Trong Đề:
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              
              <button
                type="button"
                onClick={() => {
                  setQuestionCount(5);
                  sound.playClick();
                }}
                className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                  questionCount === 5
                    ? 'bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border-cyan-400 ring-2 ring-cyan-400/40 shadow-lg shadow-cyan-500/15'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">⚡</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-display">
                    3 Phút
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-black text-white font-display">Bộ 5 Câu (Khởi động nhanh)</h4>
                  <p className="text-xs text-slate-400 mt-1">Phù hợp mở đầu tiết học, kiểm tra nhanh kiến thức trọng tâm.</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuestionCount(10);
                  sound.playClick();
                }}
                className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                  questionCount === 10
                    ? 'bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border-cyan-400 ring-2 ring-cyan-400/40 shadow-lg shadow-cyan-500/15'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">🎯</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-display">
                    Chuẩn 15 Phút
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-black text-white font-display">Bộ 10 Câu (Kiểm tra 15 phút)</h4>
                  <p className="text-xs text-slate-400 mt-1">Độ dài lý tưởng bám sát ma trận kiểm tra định kỳ trên lớp.</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuestionCount(20);
                  sound.playClick();
                }}
                className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                  questionCount === 20
                    ? 'bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border-cyan-400 ring-2 ring-cyan-400/40 shadow-lg shadow-cyan-500/15'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">🏆</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-display">
                    Ôn Thi Giữa/Cuối Kỳ
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-black text-white font-display">Bộ 20 Câu (Đấu trường chuyên sâu)</h4>
                  <p className="text-xs text-slate-400 mt-1">Ôn tập toàn diện chương trình và rèn sức bền thi cử.</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuestionCount('all');
                  sound.playClick();
                }}
                className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                  questionCount === 'all'
                    ? 'bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border-cyan-400 ring-2 ring-cyan-400/40 shadow-lg shadow-cyan-500/15'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">🌟</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 font-display">
                    {rawPool.length} Câu
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-black text-white font-display">Toàn Bộ Câu Hỏi ({rawPool.length} câu)</h4>
                  <p className="text-xs text-slate-400 mt-1">Luyện tập không giới hạn toàn bộ ngân hàng câu hỏi.</p>
                </div>
              </button>

            </div>
          </div>

          {/* BƯỚC 5: TÙY CHỌN THÔNG MINH */}
          <div className="space-y-3 pt-3 border-t border-slate-800/80">
            <label className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <Settings2 className="w-4 h-4" /> 5. Tính Năng Chống Nhìn Bài & Trợ Giúp:
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => {
                  setShuffleQuestions(!shuffleQuestions);
                  sound.playClick();
                }}
                className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                  shuffleQuestions
                    ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                  shuffleQuestions ? 'bg-cyan-500 text-white' : 'bg-slate-800 text-slate-400'
                }`}>
                  <Shuffle className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold">Xáo Trộn Câu Hỏi</p>
                  <p className="text-[10px] text-slate-400">{shuffleQuestions ? 'Đang bật ngẫu nhiên' : 'Theo thứ tự gốc'}</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShuffleOptions(!shuffleOptions);
                  sound.playClick();
                }}
                className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                  shuffleOptions
                    ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                  shuffleOptions ? 'bg-cyan-500 text-white' : 'bg-slate-800 text-slate-400'
                }`}>
                  <Shuffle className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold">Đảo Thứ Tự A,B,C,D</p>
                  <p className="text-[10px] text-slate-400">{shuffleOptions ? 'Chống nhìn bài' : 'Cố định đáp án'}</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTimerEnabled(!timerEnabled);
                  sound.playClick();
                }}
                className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                  timerEnabled
                    ? 'bg-amber-500/10 border-amber-500/40 text-amber-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                  timerEnabled ? 'bg-amber-500 text-white' : 'bg-slate-800 text-slate-400'
                }`}>
                  <Timer className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold">Đồng Hồ Đếm Ngược</p>
                  <p className="text-[10px] text-slate-400">{timerEnabled ? '30 giây / câu' : 'Không giới hạn giờ'}</p>
                </div>
              </button>
            </div>
          </div>

          {/* Nút Bắt Đầu Chơi */}
          <div className="pt-4 flex items-center justify-center">
            <button
              type="button"
              onClick={startNewQuiz}
              className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-base shadow-xl shadow-cyan-500/30 flex items-center justify-center gap-3 transform hover:-translate-y-0.5 transition-all font-display"
            >
              <Play className="w-5 h-5 fill-white" /> Bắt Đầu Đấu Trường Ngay
            </button>
          </div>

        </div>

      </div>
    );
  }

  // ============================================================================
  // GIAO DIỆN 3: TỔNG KẾT & XẾP HẠNG (GAMEOVER)
  // ============================================================================
  if (gameState === 'gameover') {
    const accuracy = activeQuestions.length > 0 
      ? Math.round((correctAnswersCount / activeQuestions.length) * 100) 
      : 0;

    return (
      <div className="max-w-3xl mx-auto p-6 sm:p-10 rounded-3xl bg-[#0F172A] border border-cyan-500/30 shadow-2xl shadow-cyan-500/10 text-center animate-in zoom-in-95 space-y-6">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-400 to-orange-500 shadow-xl shadow-amber-500/30 animate-bounce">
          <Award className="w-10 h-10 text-white" />
        </div>

        <div>
          <h2 className="text-3xl font-black text-white font-display mb-2">
            Chiến Thắng Đấu Trường Vật Lí!
          </h2>
          <p className="text-sm text-slate-400">
            Bạn đã hoàn thành xuất sắc bộ đề gồm <strong className="text-cyan-300">{activeQuestions.length} câu hỏi</strong> Vật lí Khối {currentGrade}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
            <p className="text-xs text-slate-400 font-medium">Tổng Điểm</p>
            <p className="text-2xl font-black text-cyan-400 mt-1 font-display">+{score}</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
            <p className="text-xs text-slate-400 font-medium">Độ Chính Xác</p>
            <p className="text-2xl font-black text-emerald-400 mt-1 font-display">{accuracy}%</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
            <p className="text-xs text-slate-400 font-medium">Chuỗi Combo Max</p>
            <p className="text-2xl font-black text-amber-400 mt-1 font-display">{maxStreak}x</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
            <p className="text-xs text-slate-400 font-medium">Đúng / Tổng số</p>
            <p className="text-2xl font-black text-blue-400 mt-1 font-display">
              {correctAnswersCount}/{activeQuestions.length}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            onClick={startNewQuiz}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all"
          >
            <RotateCcw className="w-4 h-4" /> Chơi Đề Mới (Xáo Trộn Khác)
          </button>

          <button
            onClick={() => {
              setGameState('setup');
              sound.playClick();
            }}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm border border-slate-700 transition-all"
          >
            <Settings2 className="w-4 h-4" /> Đổi Chương / Bài / Số Lượng
          </button>

          <button
            onClick={onFinishGame}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-cyan-300 font-bold text-sm border border-cyan-500/30 transition-all"
          >
            Xem Bảng Vinh Danh <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // ============================================================================
  // GIAO DIỆN 2: ĐANG LÀM BÀI (PLAYING)
  // ============================================================================
  if (!currentQ) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Top Bar: Progress, Timer & Streak */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-[#0F172A] border border-slate-800 shadow-lg">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs font-bold font-display">
            Câu {currentIndex + 1} / {activeQuestions.length}
          </span>
          <div className="hidden sm:flex items-center gap-1.5 max-w-[200px] overflow-hidden">
            {activeQuestions.slice(0, 20).map((_, i) => (
              <div
                key={i}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  i === currentIndex
                    ? 'bg-cyan-400 scale-125 ring-2 ring-cyan-400/40'
                    : i < currentIndex
                    ? 'bg-emerald-400'
                    : 'bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>

        {timerEnabled ? (
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700">
            <Timer className={`w-4 h-4 ${timeLeft <= 5 ? 'text-rose-400 animate-spin' : 'text-cyan-400'}`} />
            <span className={`text-sm font-black font-display ${timeLeft <= 5 ? 'text-rose-400' : 'text-slate-200'}`}>
              {timeLeft}s
            </span>
          </div>
        ) : (
          <div className="text-xs text-slate-400 font-medium">Không giới hạn giờ</div>
        )}

        <div className="flex items-center gap-3">
          {streak > 1 && (
            <div className="flex items-center gap-1 px-3 py-1 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border border-amber-500/40 text-xs font-black animate-pulse">
              <Flame className="w-4 h-4 text-orange-400 fill-orange-400" />
              <span>{streak}x Combo</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 px-3.5 py-1 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-sm font-black font-display">
            <Zap className="w-4 h-4 text-cyan-400" />
            {score} pts
          </div>
        </div>
      </div>

      {/* Thẻ Câu Hỏi */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-slate-800 shadow-xl space-y-6">
        
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                Vật lí Khối {currentGrade}
              </span>
              <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" /> Trắc nghiệm 4 lựa chọn
              </span>
            </div>
            {shuffleQuestions && (
              <span className="text-[10px] text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20 font-medium">
                🔀 Đề xáo trộn ngẫu nhiên
              </span>
            )}
          </div>

          <h3 className="text-lg sm:text-xl font-bold text-slate-100 leading-relaxed">
            <PhysicsText text={currentQ.content} />
          </h3>
        </div>

        {/* 4 Lựa chọn A, B, C, D */}
        <div className="grid grid-cols-1 gap-3.5">
          {currentQ.options.map((opt) => {
            const isSelected = selectedOption === opt.key;
            const isCorrect = opt.key === currentQ.correct_answer;

            let cardStyle = 'bg-slate-900/90 border-slate-800 text-slate-200 hover:border-slate-700 hover:bg-slate-800/80';
            
            if (isSubmitted) {
              if (isCorrect) {
                cardStyle = 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 ring-1 ring-emerald-500';
              } else if (isSelected) {
                cardStyle = 'bg-rose-500/20 border-rose-500/60 text-rose-200 ring-1 ring-rose-500';
              } else {
                cardStyle = 'opacity-40 bg-slate-900 border-slate-800 text-slate-400';
              }
            } else if (isSelected) {
              cardStyle = 'bg-cyan-500/20 border-cyan-500 text-cyan-100 ring-2 ring-cyan-500/40 shadow-lg shadow-cyan-500/10';
            }

            return (
              <button
                key={opt.key}
                disabled={isSubmitted}
                onClick={() => handleSelectOption(opt.key)}
                className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-all duration-200 ${cardStyle}`}
              >
                <div className="flex items-center gap-3.5 pr-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs shrink-0 font-display ${
                      isSelected
                        ? 'bg-cyan-500 text-white shadow-md'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {opt.key}
                  </div>
                  <div className="text-sm font-medium">
                    <PhysicsText text={opt.text} />
                  </div>
                </div>

                {isSubmitted && isCorrect && (
                  <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                )}
                {isSubmitted && isSelected && !isCorrect && (
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Lời Giải Chi Tiết */}
        {isSubmitted && (
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-700/80 space-y-2 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              Lời Giải Chi Tiết & Phương Pháp Vật Lí
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              <PhysicsText text={currentQ.explanation} />
            </p>
          </div>
        )}

        {/* Nút Hành Động */}
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => {
              setGameState('setup');
              sound.playClick();
            }}
            className="text-xs font-bold text-slate-400 hover:text-cyan-400 transition-colors"
          >
            ← Thoát ra chọn lại bài học / số lượng
          </button>

          {!isSubmitted ? (
            <button
              disabled={!selectedOption}
              onClick={handleConfirmAnswer}
              className={`px-8 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 shadow-lg transition-all ${
                selectedOption
                  ? 'bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-cyan-500/25 transform hover:-translate-y-0.5'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <CheckCircle className="w-4 h-4" /> Xác Nhận Đáp Án
            </button>
          ) : (
            <button
              onClick={handleNextQuestion}
              className="px-8 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/25 transform hover:-translate-y-0.5 transition-all"
            >
              {currentIndex + 1 < activeQuestions.length ? 'Câu Tiếp Theo' : 'Xem Tổng Kết Điểm'}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
