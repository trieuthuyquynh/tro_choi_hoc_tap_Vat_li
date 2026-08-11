import React, { useState, useEffect, useCallback } from 'react';
import { MatchingQuestion, UserProfile, GradeLevel } from '../../types';
import { MATCHING_QUESTIONS } from '../../data/physicsCurriculumData';
import { PhysicsText } from '../../components/common/Formula';
import { sound } from '../../utils/audio';
import { dbService } from '../../lib/supabase';
import confetti from 'canvas-confetti';
import { 
  Sparkles, Award, RotateCcw, ArrowRight, Zap, CheckCircle2, 
  Settings2, Play, SlidersHorizontal, Shuffle 
} from 'lucide-react';

interface MatchingGameProps {
  selectedGrade: GradeLevel;
  currentUser: UserProfile | null;
  onFinishGame?: () => void;
}

type PairCountOption = 4 | 6 | 'all';

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const MatchingGame: React.FC<MatchingGameProps> = ({
  selectedGrade,
  currentUser,
  onFinishGame
}) => {
  const [gameState, setGameState] = useState<'setup' | 'playing' | 'gameover'>('setup');
  const [pairCount, setPairCount] = useState<PairCountOption>(4);

  const rawQuestion: MatchingQuestion = 
    MATCHING_QUESTIONS.find(q => q.grade === selectedGrade || q.id.includes(String(selectedGrade))) || 
    MATCHING_QUESTIONS[0];

  const [activePairs, setActivePairs] = useState<{ id: string; left_text: string; right_text: string }[]>([]);
  const [leftItems, setLeftItems] = useState<{ id: string; text: string }[]>([]);
  const [rightItems, setRightItems] = useState<{ id: string; text: string }[]>([]);
  
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [wrongPairIds, setWrongPairIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());

  const startNewGame = useCallback(() => {
    let pairs = [...rawQuestion.pairs];
    pairs = shuffleArray(pairs);

    let count = pairs.length;
    if (pairCount !== 'all') {
      count = Math.min(pairCount, pairs.length);
    }
    const chosenPairs = pairs.slice(0, count);
    setActivePairs(chosenPairs);

    const l = chosenPairs.map(p => ({ id: p.id, text: p.left_text }));
    const r = chosenPairs.map(p => ({ id: p.id, text: p.right_text }));

    setLeftItems(shuffleArray(l));
    setRightItems(shuffleArray(r));
    setMatchedPairIds([]);
    setSelectedLeft(null);
    setSelectedRight(null);
    setWrongPairIds([]);
    setScore(0);
    setStartTime(Date.now());
    setGameState('playing');
    sound.playClick();
  }, [rawQuestion, pairCount]);

  // Khi người dùng click chọn một thẻ bên trái
  const handleLeftClick = (id: string) => {
    if (matchedPairIds.includes(id)) return;
    setSelectedLeft(id);
    sound.playClick();

    if (selectedRight) {
      checkMatch(id, selectedRight);
    }
  };

  // Khi người dùng click chọn một thẻ bên phải
  const handleRightClick = (id: string) => {
    if (matchedPairIds.includes(id)) return;
    setSelectedRight(id);
    sound.playClick();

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
      if (newMatched.length === activePairs.length) {
        setGameState('gameover');
        sound.playVictory();
        confetti({ particleCount: 150, spread: 80 });

        const timeSpent = Math.round((Date.now() - startTime) / 1000);
        dbService.saveGameSession({
          game_id: 'game-match-' + selectedGrade,
          game_title: `${rawQuestion.title} (${activePairs.length} cặp)`,
          game_type: 'matching',
          lesson_id: rawQuestion.lesson_id,
          grade: selectedGrade,
          student_id: currentUser?.id || 'guest',
          student_name: currentUser?.full_name || 'Học Sinh Ẩn Danh',
          score: (score + 15),
          max_score: activePairs.length * 15,
          accuracy: 100,
          time_spent_seconds: timeSpent,
          streak_record: activePairs.length,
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

  // ============================================================================
  // GIAO DIỆN 1: CẤU HÌNH TRƯỚC KHI CHƠI (SETUP)
  // ============================================================================
  if (gameState === 'setup') {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in zoom-in-95">
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#10241E] to-[#0A101D] border border-emerald-500/30 shadow-2xl space-y-4">
          
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold font-display">
              <Sparkles className="w-3.5 h-3.5" />
              GHÉP ĐÔI KHÁI NIỆM & CÔNG THỨC - KHỐI {selectedGrade}
            </div>
            <span className="text-xs text-slate-400 font-medium">
              Kho cặp nối hiện có: <strong className="text-emerald-300 font-bold">{rawQuestion.pairs.length} cặp</strong>
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white font-display">
            Chọn Số Lượng Cặp Thẻ Ghép Nối
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Nối các đại lượng với đơn vị SI hoặc ghép hiện tượng với bản chất vật lí. 
            Mỗi lần chơi hệ thống sẽ xáo trộn ngẫu nhiên vị trí ở 2 cột để rèn luyện trí nhớ phản xạ.
          </p>

          {/* CHỌN SỐ LƯỢNG CẶP */}
          <div className="space-y-3 pt-2">
            <label className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4" /> 1. Chọn Số Lượng Cặp Ghép Nối:
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              
              {/* 4 cặp */}
              <button
                type="button"
                onClick={() => {
                  setPairCount(4);
                  sound.playClick();
                }}
                className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                  pairCount === 4
                    ? 'bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border-emerald-400 ring-2 ring-emerald-400/40 shadow-lg shadow-emerald-500/15'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">⚡</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-display">
                    Nhanh
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-black text-white font-display">Bộ 4 Cặp Thẻ</h4>
                  <p className="text-xs text-slate-400 mt-1">Phản xạ nhanh công thức và đơn vị cơ bản.</p>
                </div>
              </button>

              {/* 6 cặp */}
              <button
                type="button"
                onClick={() => {
                  setPairCount(6);
                  sound.playClick();
                }}
                className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                  pairCount === 6
                    ? 'bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border-emerald-400 ring-2 ring-emerald-400/40 shadow-lg shadow-emerald-500/15'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">🎯</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-display">
                    Chuẩn
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-black text-white font-display">Bộ 6 Cặp Thẻ</h4>
                  <p className="text-xs text-slate-400 mt-1">Độ dài tiêu chuẩn kiểm tra toàn diện bài học.</p>
                </div>
              </button>

              {/* Tất cả */}
              <button
                type="button"
                onClick={() => {
                  setPairCount('all');
                  sound.playClick();
                }}
                className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                  pairCount === 'all'
                    ? 'bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border-emerald-400 ring-2 ring-emerald-400/40 shadow-lg shadow-emerald-500/15'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">🌟</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 font-display">
                    {rawQuestion.pairs.length} Cặp
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-black text-white font-display">Toàn Bộ ({rawQuestion.pairs.length} Cặp)</h4>
                  <p className="text-xs text-slate-400 mt-1">Thử thách ghép nối toàn bộ danh sách.</p>
                </div>
              </button>

            </div>
          </div>

          {/* Nút Bắt Đầu */}
          <div className="pt-4 flex items-center justify-center">
            <button
              type="button"
              onClick={startNewGame}
              className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 hover:from-emerald-400 hover:to-teal-500 text-white font-black text-base shadow-xl shadow-emerald-500/30 flex items-center justify-center gap-3 transform hover:-translate-y-0.5 transition-all font-display"
            >
              <Play className="w-5 h-5 fill-white" /> Bắt Đầu Ghép Cặp Ngay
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
    return (
      <div className="max-w-2xl mx-auto p-8 rounded-3xl bg-[#0F172A] border border-cyan-500/30 text-center space-y-6 shadow-2xl animate-in zoom-in-95">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-tr from-cyan-400 to-blue-600 shadow-xl shadow-cyan-500/30 animate-bounce">
          <Sparkles className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-3xl font-black text-white font-display">
          Hoàn Hảo! Nối Cặp Thành Công
        </h2>
        <p className="text-sm text-slate-400">
          Bạn đã ghép đôi chính xác 100% toàn bộ <strong className="text-emerald-300">{activePairs.length} cặp</strong> đại lượng và khái niệm vật lí!
        </p>

        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-around">
          <div>
            <p className="text-xs text-slate-400 font-medium">Tổng Điểm Nối Cặp</p>
            <p className="text-3xl font-black text-cyan-400 mt-1 font-display">+{score} pts</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Số Cặp Đã Nối</p>
            <p className="text-3xl font-black text-emerald-400 mt-1 font-display">
              {matchedPairIds.length}/{activePairs.length} Cặp
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <button
            onClick={startNewGame}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-sm shadow-lg shadow-emerald-500/25"
          >
            <RotateCcw className="w-4 h-4" /> Chơi Lại (Xáo Trộn Mới)
          </button>
          
          <button
            onClick={() => {
              setGameState('setup');
              sound.playClick();
            }}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm border border-slate-700"
          >
            <Settings2 className="w-4 h-4" /> Đổi Số Lượng Cặp
          </button>

          <button
            onClick={onFinishGame}
            className="flex items-center gap-2 px-8 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-cyan-300 font-bold text-sm border border-cyan-500/30"
          >
            Xem Bảng Vinh Danh <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // ============================================================================
  // GIAO DIỆN 2: ĐANG CHƠI GHÉP CẶP (PLAYING)
  // ============================================================================
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header Info */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-[#0F172A] border border-slate-800">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            {rawQuestion.title}
          </h3>
          <p className="text-xs text-slate-400">{rawQuestion.description}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-400">
            Đã ghép: {matchedPairIds.length}/{activePairs.length}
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
            <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>1. Chọn Khái Niệm / Đại Lượng:</span>
              <span className="text-[10px] text-slate-500 font-normal">🔀 Đã xáo trộn</span>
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
            <p className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>2. Ghép Đơn Vị / Định Nghĩa / Bản Chất:</span>
              <span className="text-[10px] text-slate-500 font-normal">🔀 Đã xáo trộn</span>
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

        {/* Gợi ý tương tác & Thoát */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <button
            onClick={() => {
              setGameState('setup');
              sound.playClick();
            }}
            className="font-bold text-slate-400 hover:text-emerald-400 transition-colors"
          >
            ← Đổi số lượng cặp
          </button>
          <span>💡 Chọn 1 thẻ ở cột trái và 1 thẻ tương ứng ở cột phải để nối liên kết!</span>
        </div>

      </div>

    </div>
  );
};
