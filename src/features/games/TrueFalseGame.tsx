import React, { useState, useCallback, useMemo } from 'react';
import { TrueFalseQuestion, UserProfile, GradeLevel } from '../../types';
import { TRUE_FALSE_QUESTIONS, CHAPTERS_DATA, LESSONS_DATA } from '../../data/physicsCurriculumData';
import { PhysicsText } from '../../components/common/Formula';
import { sound } from '../../utils/audio';
import { dbService } from '../../lib/supabase';
import confetti from 'canvas-confetti';
import { 
  Check, X, Award, RotateCcw, ArrowRight, Lightbulb, CheckCircle2, XCircle, 
  ShieldQuestion, Settings2, Play, Sparkles, SlidersHorizontal, Shuffle,
  GraduationCap, Layers, BookOpen
} from 'lucide-react';

interface TrueFalseGameProps {
  selectedGrade: GradeLevel;
  initialChapterId?: string;
  initialLessonId?: string;
  currentUser: UserProfile | null;
  onFinishGame?: () => void;
}

type QuestionCountOption = 2 | 4 | 8 | 'all';

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const TrueFalseGame: React.FC<TrueFalseGameProps> = ({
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
  const [questionCount, setQuestionCount] = useState<QuestionCountOption>(4);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);

  // Danh sách câu hỏi hoạt động
  const [activeQuestions, setActiveQuestions] = useState<TrueFalseQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userChoices, setUserChoices] = useState<Record<'a' | 'b' | 'c' | 'd', boolean | null>>({
    a: null,
    b: null,
    c: null,
    d: null
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [totalScore, setTotalScore] = useState(0);

  // Danh mục chương & bài theo khối lớp
  const availableChapters = useMemo(() => {
    return CHAPTERS_DATA.filter(c => c.grade === currentGrade);
  }, [currentGrade]);

  const availableLessons = useMemo(() => {
    if (currentChapterId === 'all') {
      return LESSONS_DATA.filter(l => l.grade === currentGrade);
    }
    return LESSONS_DATA.filter(l => l.chapter_id === currentChapterId);
  }, [currentGrade, currentChapterId]);

  const handleGradeChange = (grade: GradeLevel) => {
    setCurrentGrade(grade);
    setCurrentChapterId('all');
    setCurrentLessonId('all');
    sound.playClick();
  };

  const handleChapterChange = (chId: string) => {
    setCurrentChapterId(chId);
    setCurrentLessonId('all');
    sound.playClick();
  };

  // Lọc kho câu hỏi nguồn
  const rawPool = useMemo(() => {
    let pool = TRUE_FALSE_QUESTIONS.filter(q => q.grade === currentGrade || !q.grade);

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

    if (pool.length === 0) pool = TRUE_FALSE_QUESTIONS;
    return pool;
  }, [currentGrade, currentChapterId, currentLessonId]);

  const startNewGame = useCallback(() => {
    let pool = [...rawPool];

    if (shuffleQuestions) {
      pool = shuffleArray(pool);
    }

    let selectedCount = pool.length;
    if (questionCount !== 'all') {
      selectedCount = Math.min(questionCount, pool.length);
    }

    const chosen = pool.slice(0, selectedCount);
    setActiveQuestions(chosen);
    setCurrentIndex(0);
    setUserChoices({ a: null, b: null, c: null, d: null });
    setIsSubmitted(false);
    setTotalScore(0);
    setGameState('playing');
    sound.playClick();
  }, [rawPool, questionCount, shuffleQuestions]);

  const currentQ: TrueFalseQuestion | undefined = activeQuestions[currentIndex];

  const handleSelectChoice = (key: 'a' | 'b' | 'c' | 'd', value: boolean) => {
    if (isSubmitted) return;
    setUserChoices(prev => ({
      ...prev,
      [key]: value
    }));
    sound.playClick();
  };

  const isAllAnswered = Object.values(userChoices).every(val => val !== null);

  const handleSubmit = () => {
    if (!isAllAnswered || isSubmitted || !currentQ) return;

    setIsSubmitted(true);

    let correctCount = 0;
    currentQ.statements.forEach(st => {
      if (userChoices[st.key] === st.is_correct) {
        correctCount++;
      }
    });

    const scoreMap = [0, 5, 10, 15, 20];
    const gained = scoreMap[correctCount];
    setTotalScore(prev => prev + gained);

    if (correctCount >= 3) {
      sound.playCorrect();
      sound.playCombo(correctCount);
    } else {
      sound.playWrong();
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < activeQuestions.length) {
      setCurrentIndex(prev => prev + 1);
      setUserChoices({ a: null, b: null, c: null, d: null });
      setIsSubmitted(false);
    } else {
      setGameState('gameover');
      sound.playVictory();
      confetti({ particleCount: 100, spread: 60 });

      const totalMaxScore = activeQuestions.length * 20;
      const accuracy = totalMaxScore > 0 ? Math.round((totalScore / totalMaxScore) * 100) : 0;

      dbService.saveGameSession({
        game_id: 'game-tf-' + currentGrade,
        game_title: `Đúng / Sai Vật Lí Cấu Trúc Mới Khối ${currentGrade} (${activeQuestions.length} câu)`,
        game_type: 'true_false',
        lesson_id: currentLessonId !== 'all' ? currentLessonId : 'all',
        grade: currentGrade,
        student_id: currentUser?.id || 'guest',
        student_name: currentUser?.full_name || 'Học Sinh Ẩn Danh',
        score: totalScore,
        max_score: totalMaxScore,
        accuracy,
        time_spent_seconds: 90,
        streak_record: 4,
        answers_detail: {}
      });
    }
  };

  // ============================================================================
  // GIAO DIỆN 1: CẤU HÌNH TRƯỚC KHI CHƠI (SETUP)
  // ============================================================================
  if (gameState === 'setup') {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in zoom-in-95">
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#211A12] to-[#0A101D] border border-amber-500/30 shadow-2xl space-y-5">
          
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold font-display">
              <Sparkles className="w-3.5 h-3.5" />
              CẤU TRÚC ĐỀ THI TỐT NGHIỆP THPT MỚI - ĐÚNG / SAI
            </div>
            <span className="text-xs text-slate-400 font-medium">
              Bài tập khả dụng: <strong className="text-amber-300 font-bold">{rawPool.length} bài</strong>
            </span>
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-display">
              Chọn Khối Lớp, Chương Học & Số Lượng Đề Đúng / Sai
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
              Mỗi bài tập gồm 1 bối cảnh vật lí thực tế và 4 nhận định $a, b, c, d$ phân hóa.
            </p>
          </div>

          {/* BƯỚC 1: CHỌN KHỐI LỚP */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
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
                      ? 'bg-gradient-to-r from-amber-500 to-orange-600 border-amber-400 text-white shadow-lg shadow-amber-500/25 scale-[1.02]'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span>🛡️</span> Lớp {g}
                </button>
              ))}
            </div>
          </div>

          {/* BƯỚC 2: CHỌN CHƯƠNG HỌC */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-orange-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4" /> 2. Chọn Chương Học:
            </label>
            <select
              value={currentChapterId}
              onChange={(e) => handleChapterChange(e.target.value)}
              className="w-full p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-200 text-xs sm:text-sm font-medium focus:outline-none focus:border-amber-500 transition-colors"
            >
              <option value="all">🌟 Tất Cả Các Chương — Khối {currentGrade}</option>
              {availableChapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Chương {ch.chapter_number}: {ch.title}
                </option>
              ))}
            </select>
          </div>

          {/* BƯỚC 3: CHỌN BÀI HỌC */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" /> 3. Chọn Bài Học (Tùy chọn):
            </label>
            <select
              value={currentLessonId}
              onChange={(e) => {
                setCurrentLessonId(e.target.value);
                sound.playClick();
              }}
              className="w-full p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-200 text-xs sm:text-sm font-medium focus:outline-none focus:border-amber-500 transition-colors"
            >
              <option value="all">
                {currentChapterId === 'all' 
                  ? '📑 Tất Cả Các Bài trong Khối ' + currentGrade 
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
            <label className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4" /> 4. Chọn Số Lượng Câu Hỏi Trong Đề:
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              
              <button
                type="button"
                onClick={() => {
                  setQuestionCount(2);
                  sound.playClick();
                }}
                className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                  questionCount === 2
                    ? 'bg-gradient-to-br from-amber-500/20 to-orange-600/20 border-amber-400 ring-2 ring-amber-400/40 shadow-lg shadow-amber-500/15'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">⚡</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-display">
                    8 Nhận Định
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-black text-white font-display">Bộ 2 Câu (8 ý nhận định)</h4>
                  <p className="text-xs text-slate-400 mt-1">Khởi động nhanh tư duy logic và kiểm tra khái niệm.</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuestionCount(4);
                  sound.playClick();
                }}
                className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                  questionCount === 4
                    ? 'bg-gradient-to-br from-amber-500/20 to-orange-600/20 border-amber-400 ring-2 ring-amber-400/40 shadow-lg shadow-amber-500/15'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">🎯</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-display">
                    Chuẩn Đề Thi
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-black text-white font-display">Bộ 4 Câu (16 ý chuẩn THPT)</h4>
                  <p className="text-xs text-slate-400 mt-1">Đúng quy chuẩn Phần II trong cấu trúc đề thi THPT mới.</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuestionCount(8);
                  sound.playClick();
                }}
                className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                  questionCount === 8
                    ? 'bg-gradient-to-br from-amber-500/20 to-orange-600/20 border-amber-400 ring-2 ring-amber-400/40 shadow-lg shadow-amber-500/15'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">🏆</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30 font-display">
                    32 Nhận Định
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-black text-white font-display">Bộ 8 Câu (Thử thách chuyên sâu)</h4>
                  <p className="text-xs text-slate-400 mt-1">Rèn luyện khả năng đọc hiểu hiện tượng và số liệu thực nghiệm.</p>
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
                    ? 'bg-gradient-to-br from-amber-500/20 to-orange-600/20 border-amber-400 ring-2 ring-amber-400/40 shadow-lg shadow-amber-500/15'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">🌟</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 font-display">
                    {rawPool.length} Bài
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-black text-white font-display">Toàn Bộ Bài Tập ({rawPool.length} bài)</h4>
                  <p className="text-xs text-slate-400 mt-1">Luyện tập không giới hạn toàn bộ ngân hàng câu hỏi Đúng/Sai.</p>
                </div>
              </button>

            </div>
          </div>

          {/* BƯỚC 5: TÙY CHỌN XÁO TRỘN */}
          <div className="space-y-3 pt-3 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => {
                setShuffleQuestions(!shuffleQuestions);
                sound.playClick();
              }}
              className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                shuffleQuestions
                  ? 'bg-amber-500/10 border-amber-500/40 text-amber-200'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                shuffleQuestions ? 'bg-amber-500 text-white' : 'bg-slate-800 text-slate-400'
              }`}>
                <Shuffle className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold">Xáo Trộn Ngẫu Nhiên Bài Tập</p>
                <p className="text-[10px] text-slate-400">{shuffleQuestions ? 'Mỗi học sinh một đề khác nhau' : 'Theo thứ tự gốc'}</p>
              </div>
            </button>
          </div>

          {/* Nút Bắt Đầu */}
          <div className="pt-4 flex items-center justify-center">
            <button
              type="button"
              onClick={startNewGame}
              className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-600 to-rose-600 hover:from-amber-400 hover:to-orange-500 text-white font-black text-base shadow-xl shadow-amber-500/30 flex items-center justify-center gap-3 transform hover:-translate-y-0.5 transition-all font-display"
            >
              <Play className="w-5 h-5 fill-white" /> Bắt Đầu Thử Thách Đúng / Sai
            </button>
          </div>

        </div>
      </div>
    );
  }

  // ============================================================================
  // GIAO DIỆN 3: TỔNG KẾT (GAMEOVER)
  // ============================================================================
  if (gameState === 'gameover') {
    const totalMaxScore = activeQuestions.length * 20;
    const accuracy = totalMaxScore > 0 ? Math.round((totalScore / totalMaxScore) * 100) : 0;

    return (
      <div className="max-w-2xl mx-auto p-8 rounded-3xl bg-[#0F172A] border border-cyan-500/30 text-center space-y-6 shadow-2xl animate-in zoom-in-95">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-tr from-emerald-400 to-teal-500 shadow-xl shadow-emerald-500/30 animate-bounce">
          <Award className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-3xl font-black text-white font-display">
          Hoàn Thành Chuyên Đề Đúng / Sai!
        </h2>
        <p className="text-sm text-slate-400">
          Bạn đã hoàn thành bộ đề gồm <strong className="text-amber-300">{activeQuestions.length} câu</strong> ({activeQuestions.length * 4} nhận định) Vật lí Khối {currentGrade}.
        </p>

        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-around">
          <div>
            <p className="text-xs text-slate-400 font-medium">Tổng Điểm Đạt Được</p>
            <p className="text-3xl font-black text-cyan-400 mt-1 font-display">+{totalScore} pts</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Độ Chuẩn Xác</p>
            <p className="text-3xl font-black text-emerald-400 mt-1 font-display">
              {accuracy}%
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <button
            onClick={startNewGame}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-sm shadow-lg shadow-emerald-500/25"
          >
            <RotateCcw className="w-4 h-4" /> Làm Đề Mới (Xáo Trộn)
          </button>
          
          <button
            onClick={() => {
              setGameState('setup');
              sound.playClick();
            }}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm border border-slate-700"
          >
            <Settings2 className="w-4 h-4" /> Đổi Chương / Bài / Số Lượng
          </button>

          <button
            onClick={onFinishGame}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-cyan-300 font-bold text-sm border border-cyan-500/30"
          >
            Xem Thành Tích <ArrowRight className="w-4 h-4" />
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
      
      <div className="flex items-center justify-between p-4 rounded-2xl bg-[#0F172A] border border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold font-display">
            Vật lí Khối {currentGrade} - Cấu Trúc THPT Mới
          </span>
          <span className="text-xs text-slate-400 font-medium">
            Câu {currentIndex + 1} / {activeQuestions.length} (Gồm 4 nhận định a, b, c, d)
          </span>
        </div>
        <div className="px-3.5 py-1 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-sm font-black font-display">
          Điểm: {totalScore} pts
        </div>
      </div>

      <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-slate-800 shadow-xl space-y-6">
        
        <div className="space-y-2 border-b border-slate-800/80 pb-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-wider">
              <ShieldQuestion className="w-4 h-4" /> Bối Cảnh Thực Tế & Số Liệu Vật Lí:
            </div>
            {shuffleQuestions && (
              <span className="text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 font-medium">
                🔀 Đề xáo trộn ngẫu nhiên
              </span>
            )}
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-100 leading-relaxed">
            <PhysicsText text={currentQ.context} />
          </h3>
        </div>

        <div className="space-y-3.5">
          {currentQ.statements.map((st) => {
            const userChoice = userChoices[st.key];
            const isAnswerCorrect = isSubmitted && userChoice === st.is_correct;

            let rowBg = 'bg-slate-900/90 border-slate-800';
            if (isSubmitted) {
              rowBg = isAnswerCorrect ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-rose-500/10 border-rose-500/40';
            }

            return (
              <div key={st.key} className={`p-4 rounded-2xl border transition-all ${rowBg}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  
                  <div className="flex items-start gap-3">
                    <span className="w-7 h-7 rounded-xl bg-slate-800 text-cyan-400 font-black text-xs flex items-center justify-center shrink-0 uppercase font-display">
                      {st.key}
                    </span>
                    <div className="text-sm font-medium text-slate-200 leading-relaxed">
                      <PhysicsText text={st.text} />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      disabled={isSubmitted}
                      onClick={() => handleSelectChoice(st.key, true)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
                        userChoice === true
                          ? 'bg-emerald-500 text-white border-emerald-400 shadow-md shadow-emerald-500/20'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white hover:border-slate-600'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" /> ĐÚNG
                    </button>

                    <button
                      disabled={isSubmitted}
                      onClick={() => handleSelectChoice(st.key, false)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
                        userChoice === false
                          ? 'bg-rose-500 text-white border-rose-400 shadow-md shadow-rose-500/20'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white hover:border-slate-600'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" /> SAI
                    </button>
                  </div>

                </div>

                {isSubmitted && st.explanation && (
                  <div className="mt-3 pt-3 border-t border-slate-800 text-xs flex items-start gap-2">
                    {st.is_correct ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <span className="text-slate-300">
                      <strong className={st.is_correct ? 'text-emerald-400' : 'text-rose-400'}>
                        {st.is_correct ? 'ĐÚNG:' : 'SAI:'}
                      </strong>{' '}
                      <PhysicsText text={st.explanation} />
                    </span>
                  </div>
                )}

              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => {
              setGameState('setup');
              sound.playClick();
            }}
            className="text-xs font-bold text-slate-400 hover:text-amber-400 transition-colors"
          >
            ← Thoát ra chọn lại bài học / số lượng
          </button>

          {!isSubmitted ? (
            <button
              disabled={!isAllAnswered}
              onClick={handleSubmit}
              className={`px-8 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 shadow-lg transition-all ${
                isAllAnswered
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white shadow-amber-500/25 transform hover:-translate-y-0.5'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Lightbulb className="w-4 h-4" /> Chấm Điểm 4 Nhận Định
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="px-8 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-cyan-500/25 transform hover:-translate-y-0.5 transition-all"
            >
              {currentIndex + 1 < activeQuestions.length ? 'Câu Tiếp Theo' : 'Xem Tổng Kết'}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
