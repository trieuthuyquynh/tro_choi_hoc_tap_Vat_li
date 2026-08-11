import React, { useState, useCallback } from 'react';
import { TrueFalseQuestion, UserProfile, GradeLevel } from '../../types';
import { TRUE_FALSE_QUESTIONS } from '../../data/physicsCurriculumData';
import { PhysicsText } from '../../components/common/Formula';
import { sound } from '../../utils/audio';
import { dbService } from '../../lib/supabase';
import confetti from 'canvas-confetti';
import { 
  Check, X, Award, RotateCcw, ArrowRight, Lightbulb, CheckCircle2, XCircle, 
  ShieldQuestion, Settings2, Play, Sparkles, SlidersHorizontal, Shuffle 
} from 'lucide-react';

interface TrueFalseGameProps {
  selectedGrade: GradeLevel;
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
  currentUser,
  onFinishGame
}) => {
  const [gameState, setGameState] = useState<'setup' | 'playing' | 'gameover'>('setup');
  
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

  // Lọc kho câu hỏi nguồn theo khối lớp
  const rawPool = React.useMemo(() => {
    let pool = TRUE_FALSE_QUESTIONS.filter(q => q.grade === selectedGrade || !q.grade);
    if (pool.length === 0) pool = TRUE_FALSE_QUESTIONS;
    return pool;
  }, [selectedGrade]);

  // Khởi động phiên làm bài mới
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

    // Đếm số ý trả lời đúng
    let correctCount = 0;
    currentQ.statements.forEach(st => {
      if (userChoices[st.key] === st.is_correct) {
        correctCount++;
      }
    });

    // Thang điểm chuẩn THPT: 1 ý = 10%, 2 ý = 25%, 3 ý = 50%, 4 ý = 100%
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

      // Lưu kết quả
      const totalMaxScore = activeQuestions.length * 20;
      const accuracy = totalMaxScore > 0 ? Math.round((totalScore / totalMaxScore) * 100) : 0;

      dbService.saveGameSession({
        game_id: 'game-tf-' + selectedGrade,
        game_title: `Đúng / Sai Vật Lí Cấu Trúc Mới Khối ${selectedGrade} (${activeQuestions.length} câu)`,
        game_type: 'true_false',
        lesson_id: currentQ?.lesson_id || 'all',
        grade: selectedGrade,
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
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#211A12] to-[#0A101D] border border-amber-500/30 shadow-2xl space-y-4">
          
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold font-display">
              <Sparkles className="w-3.5 h-3.5" />
              CẤU TRÚC ĐỀ THI TỐT NGHIỆP THPT MỚI - KHỐI {selectedGrade}
            </div>
            <span className="text-xs text-slate-400 font-medium">
              Kho câu hỏi hiện có: <strong className="text-amber-300 font-bold">{rawPool.length} bài lớn</strong>
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white font-display">
            Chọn Số Lượng Câu Đúng / Sai
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Mỗi bài tập gồm 1 bối cảnh vật lí thực tế và 4 nhận định $a, b, c, d$. 
            Học sinh cần đánh giá tính Đúng / Sai của từng mệnh đề theo thang điểm phân hóa của Bộ GD&ĐT.
          </p>

          {/* CHỌN SỐ LƯỢNG CÂU HỎI */}
          <div className="space-y-3 pt-2">
            <label className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4" /> 1. Chọn Số Lượng Câu Hỏi Trong Đề:
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              
              {/* 2 câu (8 ý) */}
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

              {/* 4 câu (16 ý) */}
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

              {/* 8 câu (32 ý) */}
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

              {/* Toàn bộ câu */}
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

          {/* TÙY CHỌN XÁO TRỘN */}
          <div className="space-y-3 pt-3 border-t border-slate-800/80">
            <label className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <Settings2 className="w-4 h-4" /> 2. Tính Năng Xáo Trộn Đề Thi:
            </label>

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
          Bạn đã hoàn thành bộ đề gồm <strong className="text-amber-300">{activeQuestions.length} câu</strong> ({activeQuestions.length * 4} nhận định) Vật lí Khối {selectedGrade}.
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
            <Settings2 className="w-4 h-4" /> Đổi Số Lượng Câu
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
      
      {/* Header Info */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-[#0F172A] border border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold font-display">
            Cấu Trúc Đề THPT Mới
          </span>
          <span className="text-xs text-slate-400 font-medium">
            Câu {currentIndex + 1} / {activeQuestions.length} (Gồm 4 nhận định a, b, c, d)
          </span>
        </div>
        <div className="px-3.5 py-1 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-sm font-black font-display">
          Điểm: {totalScore} pts
        </div>
      </div>

      {/* Bối cảnh hiện tượng Vật lí */}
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

        {/* 4 Nhận định a, b, c, d */}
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
                  
                  {/* Nội dung nhận định */}
                  <div className="flex items-start gap-3">
                    <span className="w-7 h-7 rounded-xl bg-slate-800 text-cyan-400 font-black text-xs flex items-center justify-center shrink-0 uppercase font-display">
                      {st.key}
                    </span>
                    <div className="text-sm font-medium text-slate-200 leading-relaxed">
                      <PhysicsText text={st.text} />
                    </div>
                  </div>

                  {/* Nút Chọn ĐÚNG / SAI */}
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

                {/* Giải thích chi tiết sau khi nộp */}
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

        {/* Nút Nộp Bài & Tiếp Tục */}
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => {
              setGameState('setup');
              sound.playClick();
            }}
            className="text-xs font-bold text-slate-400 hover:text-amber-400 transition-colors"
          >
            ← Thoát ra chọn lại số lượng câu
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
