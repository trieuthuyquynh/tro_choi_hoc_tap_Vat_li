import React, { useState, useEffect } from 'react';
import { MultipleChoiceQuestion, UserProfile, GradeLevel } from '../../types';
import { MULTIPLE_CHOICE_QUESTIONS } from '../../data/physicsCurriculumData';
import { Formula, PhysicsText } from '../../components/common/Formula';
import { sound } from '../../utils/audio';
import { dbService } from '../../lib/supabase';
import confetti from 'canvas-confetti';
import { Timer, Flame, CheckCircle, XCircle, Award, RotateCcw, ArrowRight, Lightbulb, Zap, HelpCircle } from 'lucide-react';

interface QuizGameProps {
  selectedGrade: GradeLevel;
  lessonId?: string;
  currentUser: UserProfile | null;
  onFinishGame?: () => void;
}

export const QuizGame: React.FC<QuizGameProps> = ({
  selectedGrade,
  lessonId,
  currentUser,
  onFinishGame
}) => {
  // Lọc câu hỏi theo khối lớp hoặc bài học
  const questionsList = React.useMemo(() => {
    let filtered = MULTIPLE_CHOICE_QUESTIONS;
    if (lessonId) {
      filtered = filtered.filter(q => q.lesson_id === lessonId);
    }
    // Nếu không đủ câu hỏi ở bài học, lấy tất cả theo khối lớp
    if (filtered.length === 0) {
      filtered = MULTIPLE_CHOICE_QUESTIONS;
    }
    return filtered;
  }, [selectedGrade, lessonId]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30); // 30s mỗi câu
  const [isGameOver, setIsGameOver] = useState(false);
  const [startTime] = useState(Date.now());

  const currentQ: MultipleChoiceQuestion = questionsList[currentIndex] || questionsList[0];

  // Bộ đếm thời gian
  useEffect(() => {
    if (isGameOver || isSubmitted) return;

    if (timeLeft <= 0) {
      // Hết giờ coi như trả lời sai
      setIsSubmitted(true);
      setStreak(0);
      sound.playWrong();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isGameOver, isSubmitted]);

  // Xử lý khi chọn đáp án
  const handleSelectOption = (key: 'A' | 'B' | 'C' | 'D') => {
    if (isSubmitted) return;
    setSelectedOption(key);
    sound.playClick();
  };

  // Xác nhận câu trả lời
  const handleConfirmAnswer = () => {
    if (!selectedOption || isSubmitted) return;

    setIsSubmitted(true);
    const isCorrect = selectedOption === currentQ.correct_answer;

    if (isCorrect) {
      const bonusStreak = (streak + 1) * 2;
      const gained = currentQ.points + bonusStreak;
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

  // Chuyển sang câu hỏi tiếp theo
  const handleNextQuestion = () => {
    if (currentIndex + 1 < questionsList.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
      setTimeLeft(30);
    } else {
      // Hoàn thành trò chơi
      finishGame();
    }
  };

  const finishGame = () => {
    setIsGameOver(true);
    sound.playVictory();

    // Bắn pháo hoa Confetti
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 }
    });

    // Lưu kết quả vào database/localStorage
    const totalQuestions = questionsList.length;
    const accuracy = Math.round((correctAnswersCount / totalQuestions) * 100);
    const timeSpent = Math.round((Date.now() - startTime) / 1000);

    dbService.saveGameSession({
      game_id: 'game-quiz-' + selectedGrade,
      game_title: `Đấu Trường Trắc Nghiệm Vật Lí ${selectedGrade}`,
      game_type: 'multiple_choice',
      lesson_id: lessonId || 'all',
      grade: selectedGrade,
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

  // Chơi lại từ đầu
  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsSubmitted(false);
    setScore(0);
    setStreak(0);
    setCorrectAnswersCount(0);
    setTimeLeft(30);
    setIsGameOver(false);
  };

  if (isGameOver) {
    const accuracy = Math.round((correctAnswersCount / questionsList.length) * 100);

    return (
      <div className="max-w-3xl mx-auto p-6 sm:p-10 rounded-3xl bg-[#0F172A] border border-cyan-500/30 shadow-2xl shadow-cyan-500/10 text-center animate-in zoom-in-95">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-400 to-orange-500 shadow-xl shadow-amber-500/30 mb-5 animate-bounce">
          <Award className="w-10 h-10 text-white" />
        </div>

        <h2 className="text-3xl font-black text-white font-display mb-2">
          Chiến Thắng Đấu Trường Vật Lí!
        </h2>
        <p className="text-sm text-slate-400 mb-8">
          Bạn đã hoàn thành xuất sắc bộ câu hỏi trắc nghiệm môn Vật Lí Khối {selectedGrade}
        </p>

        {/* Thẻ Thống kê thành tích */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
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
              {correctAnswersCount}/{questionsList.length}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={handleRestart}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm border border-slate-700 transition-all"
          >
            <RotateCcw className="w-4 h-4" /> Chơi Lại Màn Này
          </button>
          <button
            onClick={onFinishGame}
            className="flex items-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-cyan-500/25 transition-all"
          >
            Xem Bảng Xếp Hạng <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Top Bar: Progress, Timer & Streak */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-[#0F172A] border border-slate-800 shadow-lg">
        
        {/* Câu hỏi số mấy */}
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs font-bold font-display">
            Câu {currentIndex + 1} / {questionsList.length}
          </span>
          <div className="hidden sm:flex items-center gap-1.5">
            {questionsList.map((_, i) => (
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

        {/* Đồng hồ đếm ngược */}
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700">
          <Timer className={`w-4 h-4 ${timeLeft <= 5 ? 'text-rose-400 animate-spin' : 'text-cyan-400'}`} />
          <span className={`text-sm font-black font-display ${timeLeft <= 5 ? 'text-rose-400' : 'text-slate-200'}`}>
            {timeLeft}s
          </span>
        </div>

        {/* Điểm & Streak Combo */}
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
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
              Vật lí Khối {selectedGrade}
            </span>
            <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" /> Trắc nghiệm 4 lựa chọn
            </span>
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

        {/* Lời Giải Chi Tiết sau khi trả lời */}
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
        <div className="flex items-center justify-end pt-2">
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
              {currentIndex + 1 < questionsList.length ? 'Câu Tiếp Theo' : 'Xem Tổng Kết Điểm'}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
