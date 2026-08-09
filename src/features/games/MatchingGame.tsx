import React, { useState, useEffect } from 'react';
import { MatchingQuestion, UserProfile, GradeLevel } from '../../types';
import { MATCHING_QUESTIONS } from '../../data/physicsCurriculumData';
import { PhysicsText } from '../../components/common/Formula';
import { sound } from '../../utils/audio';
import { dbService } from '../../lib/supabase';
import confetti from 'canvas-confetti';
import { Sparkles, Award, RotateCcw, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';

interface MatchingGameProps {
  selectedGrade: GradeLevel;
  currentUser: UserProfile | null;
  onFinishGame?: () => void;
}

export const MatchingGame: React.FC<MatchingGameProps> = ({
  selectedGrade,
  currentUser,
  onFinishGame
}) => {
  const currentQ: MatchingQuestion = MATCHING_QUESTIONS.find(q => q.id.includes(String(selectedGrade))) || MATCHING_QUESTIONS[0];

  // Trộn danh sách bên trái và bên phải
  const [leftItems, setLeftItems] = useState<{ id: string; text: string }[]>([]);
  const [rightItems, setRightItems] = useState<{ id: string; text: string }[]>([]);
  
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [wrongPairIds, setWrongPairIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [startTime] = useState(Date.now());

  // Khởi tạo trò chơi
  useEffect(() => {
    initGame();
  }, [currentQ]);

  const initGame = () => {
    const pairs = currentQ.pairs;
    const l = pairs.map(p => ({ id: p.id, text: p.left_text }));
    const r = pairs.map(p => ({ id: p.id, text: p.right_text }));

    // Xáo trộn ngẫu nhiên (Fisher-Yates Shuffle)
    setLeftItems([...l].sort(() => Math.random() - 0.5));
    setRightItems([...r].sort(() => Math.random() - 0.5));
    setMatchedPairIds([]);
    setSelectedLeft(null);
    setSelectedRight(null);
    setIsCompleted(false);
  };

  // Khi người dùng click chọn một thẻ bên trái
  const handleLeftClick = (id: string) => {
    if (matchedPairIds.includes(id)) return;
    setSelectedLeft(id);
    sound.playClick();

    // Nếu đã chọn bên phải trước đó, tiến hành so khớp
    if (selectedRight) {
      checkMatch(id, selectedRight);
    }
  };

  // Khi người dùng click chọn một thẻ bên phải
  const handleRightClick = (id: string) => {
    if (matchedPairIds.includes(id)) return;
    setSelectedRight(id);
    sound.playClick();

    // Nếu đã chọn bên trái trước đó, tiến hành so khớp
    if (selectedLeft) {
      checkMatch(selectedLeft, id);
    }
  };

  // Kiểm tra 2 thẻ có khớp nhau không
  const checkMatch = (leftId: string, rightId: string) => {
    if (leftId === rightId) {
      // Đúng cặp!
      const newMatched = [...matchedPairIds, leftId];
      setMatchedPairIds(newMatched);
      setScore(prev => prev + 15);
      sound.playMatchPair();
      sound.playCombo(newMatched.length);

      setSelectedLeft(null);
      setSelectedRight(null);

      // Nếu đã nối hết tất cả các cặp
      if (newMatched.length === currentQ.pairs.length) {
        setIsCompleted(true);
        sound.playVictory();
        confetti({ particleCount: 150, spread: 80 });

        const timeSpent = Math.round((Date.now() - startTime) / 1000);
        dbService.saveGameSession({
          game_id: 'game-match-' + selectedGrade,
          game_title: currentQ.title,
          game_type: 'matching',
          lesson_id: currentQ.lesson_id,
          grade: selectedGrade,
          student_id: currentUser?.id || 'guest',
          student_name: currentUser?.full_name || 'Học Sinh Ẩn Danh',
          score: (score + 15),
          max_score: currentQ.pairs.length * 15,
          accuracy: 100,
          time_spent_seconds: timeSpent,
          streak_record: currentQ.pairs.length,
          answers_detail: {}
        });
      }
    } else {
      // Nối sai
      sound.playWrong();
      setWrongPairIds([leftId, rightId]);
      setTimeout(() => {
        setWrongPairIds([]);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 700);
    }
  };

  if (isCompleted) {
    return (
      <div className="max-w-2xl mx-auto p-8 rounded-3xl bg-[#0F172A] border border-cyan-500/30 text-center space-y-6 shadow-2xl">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-tr from-cyan-400 to-blue-600 shadow-xl shadow-cyan-500/30">
          <Sparkles className="w-10 h-10 text-white animate-spin-slow" />
        </div>
        <h2 className="text-3xl font-black text-white font-display">
          Hoàn Hảo! Nối Cặp Thành Công
        </h2>
        <p className="text-sm text-slate-400">
          Bạn đã ghép đôi chính xác 100% các đại lượng và khái niệm vật lí một cách xuất sắc!
        </p>

        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-around">
          <div>
            <p className="text-xs text-slate-400 font-medium">Tổng Điểm Nối Cặp</p>
            <p className="text-3xl font-black text-cyan-400 mt-1 font-display">+{score} pts</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Số Cặp Đã Nối</p>
            <p className="text-3xl font-black text-emerald-400 mt-1 font-display">
              {matchedPairIds.length}/{currentQ.pairs.length} Cặp
            </p>
          </div>
        </div>

        <div className="flex justify-center gap-4">
          <button
            onClick={initGame}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm"
          >
            <RotateCcw className="w-4 h-4" /> Chơi Lại Màn Này
          </button>
          <button
            onClick={onFinishGame}
            className="flex items-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-sm shadow-lg shadow-cyan-500/25"
          >
            Xem Bảng Vinh Danh <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header Info */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-[#0F172A] border border-slate-800">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            {currentQ.title}
          </h3>
          <p className="text-xs text-slate-400">{currentQ.description}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-400">
            Đã ghép: {matchedPairIds.length}/{currentQ.pairs.length}
          </span>
          <div className="px-3.5 py-1 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-sm font-black font-display">
            {score} pts
          </div>
        </div>
      </div>

      {/* Đấu Trường Ghép Cặp 2 Cột */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-slate-800 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Cột Bên Trái */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">
              1. Chọn Khái Niệm / Đại Lượng:
            </p>
            {leftItems.map((item) => {
              const isMatched = matchedPairIds.includes(item.id);
              const isSelected = selectedLeft === item.id;
              const isWrong = wrongPairIds.includes(item.id);

              let style = 'bg-slate-900/90 border-slate-800 text-slate-200 hover:border-cyan-500/50 hover:bg-slate-800';
              if (isMatched) {
                style = 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 opacity-60 cursor-default ring-1 ring-emerald-500/40';
              } else if (isWrong) {
                style = 'bg-rose-500/20 border-rose-500 text-rose-200 animate-shake';
              } else if (isSelected) {
                style = 'bg-cyan-500/20 border-cyan-500 text-cyan-200 ring-2 ring-cyan-500/50 shadow-lg shadow-cyan-500/20 scale-[1.02]';
              }

              return (
                <button
                  key={item.id}
                  disabled={isMatched}
                  onClick={() => handleLeftClick(item.id)}
                  className={`w-full p-4 rounded-2xl border text-left font-medium text-sm flex items-center justify-between transition-all duration-200 ${style}`}
                >
                  <div>
                    <PhysicsText text={item.text} />
                  </div>
                  {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Cột Bên Phải */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">
              2. Ghép Đơn Vị / Định Nghĩa / Bản Chất:
            </p>
            {rightItems.map((item) => {
              const isMatched = matchedPairIds.includes(item.id);
              const isSelected = selectedRight === item.id;
              const isWrong = wrongPairIds.includes(item.id);

              let style = 'bg-slate-900/90 border-slate-800 text-slate-200 hover:border-amber-500/50 hover:bg-slate-800';
              if (isMatched) {
                style = 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 opacity-60 cursor-default ring-1 ring-emerald-500/40';
              } else if (isWrong) {
                style = 'bg-rose-500/20 border-rose-500 text-rose-200 animate-shake';
              } else if (isSelected) {
                style = 'bg-amber-500/20 border-amber-500 text-amber-200 ring-2 ring-amber-500/50 shadow-lg shadow-amber-500/20 scale-[1.02]';
              }

              return (
                <button
                  key={item.id}
                  disabled={isMatched}
                  onClick={() => handleRightClick(item.id)}
                  className={`w-full p-4 rounded-2xl border text-left font-medium text-sm flex items-center justify-between transition-all duration-200 ${style}`}
                >
                  <div>
                    <PhysicsText text={item.text} />
                  </div>
                  {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                </button>
              );
            })}
          </div>

        </div>

        {/* Gợi ý tương tác */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 text-center text-xs text-slate-400">
          💡 Chọn 1 thẻ ở cột trái và 1 thẻ tương ứng ở cột phải để nối liên kết vật lí!
        </div>

      </div>

    </div>
  );
};
