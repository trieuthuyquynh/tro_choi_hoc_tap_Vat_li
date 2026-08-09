import React, { useState } from 'react';
import { TrueFalseQuestion, UserProfile, GradeLevel } from '../../types';
import { TRUE_FALSE_QUESTIONS } from '../../data/physicsCurriculumData';
import { PhysicsText } from '../../components/common/Formula';
import { sound } from '../../utils/audio';
import { dbService } from '../../lib/supabase';
import confetti from 'canvas-confetti';
import { Check, X, Award, RotateCcw, ArrowRight, Lightbulb, CheckCircle2, XCircle, ShieldQuestion } from 'lucide-react';

interface TrueFalseGameProps {
  selectedGrade: GradeLevel;
  currentUser: UserProfile | null;
  onFinishGame?: () => void;
}

export const TrueFalseGame: React.FC<TrueFalseGameProps> = ({
  selectedGrade,
  currentUser,
  onFinishGame
}) => {
  const questions = TRUE_FALSE_QUESTIONS;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userChoices, setUserChoices] = useState<Record<'a' | 'b' | 'c' | 'd', boolean | null>>({
    a: null,
    b: null,
    c: null,
    d: null
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const currentQ: TrueFalseQuestion = questions[currentIndex] || questions[0];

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
    if (!isAllAnswered || isSubmitted) return;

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
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(prev => prev + 1);
      setUserChoices({ a: null, b: null, c: null, d: null });
      setIsSubmitted(false);
    } else {
      setIsFinished(true);
      sound.playVictory();
      confetti({ particleCount: 100, spread: 60 });

      // Lưu kết quả
      dbService.saveGameSession({
        game_id: 'game-tf-' + selectedGrade,
        game_title: `Đúng / Sai Vật Lí Cấu Trúc Mới Khối ${selectedGrade}`,
        game_type: 'true_false',
        lesson_id: currentQ.lesson_id,
        grade: selectedGrade,
        student_id: currentUser?.id || 'guest',
        student_name: currentUser?.full_name || 'Học Sinh Ẩn Danh',
        score: totalScore,
        max_score: questions.length * 20,
        accuracy: Math.round((totalScore / (questions.length * 20)) * 100),
        time_spent_seconds: 90,
        streak_record: 4,
        answers_detail: {}
      });
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setUserChoices({ a: null, b: null, c: null, d: null });
    setIsSubmitted(false);
    setTotalScore(0);
    setIsFinished(false);
  };

  if (isFinished) {
    return (
      <div className="max-w-2xl mx-auto p-8 rounded-3xl bg-[#0F172A] border border-cyan-500/30 text-center space-y-6 shadow-2xl">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-tr from-emerald-400 to-teal-500 shadow-xl shadow-emerald-500/30">
          <Award className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-3xl font-black text-white font-display">
          Hoàn Thành Chuyên Đề Đúng / Sai!
        </h2>
        <p className="text-sm text-slate-400">
          Bạn đã rèn luyện tư duy phản biện vật lí theo cấu trúc đề thi THPT mới nhất của Bộ GD&ĐT.
        </p>

        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-around">
          <div>
            <p className="text-xs text-slate-400 font-medium">Tổng Điểm Đạt Được</p>
            <p className="text-3xl font-black text-cyan-400 mt-1 font-display">+{totalScore} pts</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Độ Chuẩn Xác</p>
            <p className="text-3xl font-black text-emerald-400 mt-1 font-display">
              {Math.round((totalScore / (questions.length * 20)) * 100)}%
            </p>
          </div>
        </div>

        <div className="flex justify-center gap-4">
          <button
            onClick={handleRestart}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm"
          >
            <RotateCcw className="w-4 h-4" /> Làm Lại Bộ Đề
          </button>
          <button
            onClick={onFinishGame}
            className="flex items-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-sm shadow-lg shadow-cyan-500/25"
          >
            Xem Thành Tích <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header Info */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-[#0F172A] border border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold font-display">
            Cấu Trúc Đề THPT Mới
          </span>
          <span className="text-xs text-slate-400 font-medium">
            Câu {currentIndex + 1} / {questions.length} (Mỗi câu gồm 4 nhận định a, b, c, d)
          </span>
        </div>
        <div className="px-3.5 py-1 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-sm font-black font-display">
          Điểm: {totalScore} pts
        </div>
      </div>

      {/* Bối cảnh hiện tượng Vật lí */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-slate-800 shadow-xl space-y-6">
        
        <div className="space-y-2 border-b border-slate-800/80 pb-5">
          <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-wider">
            <ShieldQuestion className="w-4 h-4" /> Bối Cảnh Thực Tế & Số Liệu Vật Lí:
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
          <div className="text-xs text-slate-400">
            {!isAllAnswered && !isSubmitted && 'Vui lòng chọn Đúng hoặc Sai cho cả 4 nhận định.'}
          </div>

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
              {currentIndex + 1 < questions.length ? 'Câu Tiếp Theo' : 'Xem Tổng Kết'}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
