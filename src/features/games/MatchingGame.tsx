import React, { useState, useCallback, useMemo } from 'react';
import { MatchingQuestion, UserProfile, GradeLevel } from '../../types';
import { MATCHING_QUESTIONS, CHAPTERS_DATA, LESSONS_DATA } from '../../data/physicsCurriculumData';
import { PhysicsText } from '../../components/common/Formula';
import { sound } from '../../utils/audio';
import { dbService } from '../../lib/supabase';
import confetti from 'canvas-confetti';
import { 
  Sparkles, Award, RotateCcw, ArrowRight, Zap, CheckCircle2, 
  Settings2, Play, SlidersHorizontal, Shuffle, GraduationCap, Layers, BookOpen 
} from 'lucide-react';

interface MatchingGameProps {
  selectedGrade: GradeLevel;
  initialChapterId?: string;
  initialLessonId?: string;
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

  const [pairCount, setPairCount] = useState<PairCountOption>(4);

  // Danh mục chương & bài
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
  const rawQuestion: MatchingQuestion = useMemo(() => {
    let list = MATCHING_QUESTIONS.filter(q => q.grade === currentGrade || q.id.includes(String(currentGrade)));
    
    if (currentLessonId !== 'all') {
      const byLesson = list.find(q => q.lesson_id === currentLessonId);
      if (byLesson) return byLesson;
    }

    if (currentChapterId !== 'all') {
      const lessonIdsInChapter = LESSONS_DATA
        .filter(l => l.chapter_id === currentChapterId)
        .map(l => l.id);
      
      const byChapter = list.find(q => 
        (q.chapter_id && q.chapter_id === currentChapterId) || 
        lessonIdsInChapter.includes(q.lesson_id)
      );
      if (byChapter) return byChapter;
    }

    return list[0] || MATCHING_QUESTIONS[0];
  }, [currentGrade, currentChapterId, currentLessonId]);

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

  const handleLeftClick = (id: string) => {
    if (matchedPairIds.includes(id)) return;
    setSelectedLeft(id);
    sound.playClick();

    if (selectedRight) {
      checkMatch(id, selectedRight);
    }
  };

  const handleRightClick = (id: string) => {
    if (matchedPairIds.includes(id)) return;
    setSelectedRight(id);
    sound.playClick();

    if (selectedLeft) {
      checkMatch(selectedLeft, id);
    }
  };

  const checkMatch = (leftId: string, rightId: string) => {
    if (leftId === rightId) {
      const newMatched = [...matchedPairIds, leftId];
      setMatchedPairIds(newMatched);
      setScore(prev => prev + 15);
      sound.playMatchPair();
      sound.playCombo(newMatched.length);

      setSelectedLeft(null);
      setSelectedRight(null);

      if (newMatched.length === activePairs.length) {
        setGameState('gameover');
        sound.playVictory();
        confetti({ particleCount: 150, spread: 80 });

        const timeSpent = Math.round((Date.now() - startTime) / 1000);
        dbService.saveGameSession({
          game_id: 'game-match-' + currentGrade,
          game_title: `${rawQuestion.title} (${activePairs.length} cặp)`,
          game_type: 'matching',
          lesson_id: rawQuestion.lesson_id,
          grade: currentGrade,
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
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#10241E] to-[#0A101D] border border-emerald-500/30 shadow-2xl space-y-5">
          
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold font-display">
              <Sparkles className="w-3.5 h-3.5" />
              GHÉP ĐÔI KHÁI NIỆM & CÔNG THỨC VẬT LÍ
            </div>
            <span className="text-xs text-slate-400 font-medium">
              Cặp nối khả dụng: <strong className="text-emerald-300 font-bold">{rawQuestion.pairs.length} cặp</strong>
            </span>
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-display">
              Chọn Khối Lớp, Chương Học & Số Lượng Cặp Thẻ
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
              Nối đại lượng với đơn vị SI hoặc ghép hiện tượng với bản chất vật lí tương ứng.
            </p>
          </div>

          {/* BƯỚC 1: CHỌN KHỐI LỚP */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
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
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-600 border-emerald-400 text-white shadow-lg shadow-emerald-500/25 scale-[1.02]'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span>⚡</span> Lớp {g}
                </button>
              ))}
            </div>
          </div>

          {/* BƯỚC 2: CHỌN CHƯƠNG HỌC */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4" /> 2. Chọn Chương Học:
            </label>
            <select
              value={currentChapterId}
              onChange={(e) => handleChapterChange(e.target.value)}
              className="w-full p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-200 text-xs sm:text-sm font-medium focus:outline-none focus:border-emerald-500 transition-colors"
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
            <label className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" /> 3. Chọn Bài Học (Tùy chọn):
            </label>
            <select
              value={currentLessonId}
              onChange={(e) => {
                setCurrentLessonId(e.target.value);
                sound.playClick();
              }}
              className="w-full p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-200 text-xs sm:text-sm font-medium focus:outline-none focus:border-emerald-500 transition-colors"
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

          {/* BƯỚC 4: CHỌN SỐ LƯỢNG CẶP */}
          <div className="space-y-3 pt-3 border-t border-slate-800/80">
            <label className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4" /> 4. Chọn Số Lượng Cặp Ghép Nối:
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              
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
          Bạn đã ghép đôi chính xác 100% toàn bộ <strong className="text-emerald-300">{activePairs.length} cặp</strong> đại lượng và khái niệm Vật lí Khối {currentGrade}!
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
            <Settings2 className="w-4 h-4" /> Đổi Chương / Bài / Số Cặp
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
      
      <div className="flex items-center justify-between p-4 rounded-2xl bg-[#0F172A] border border-slate-800">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            Vật lí Khối {currentGrade}: {rawQuestion.title}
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

      <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-slate-800 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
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

        <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <button
            onClick={() => {
              setGameState('setup');
              sound.playClick();
            }}
            className="font-bold text-slate-400 hover:text-emerald-400 transition-colors"
          >
            ← Đổi chương / bài học / số lượng cặp
          </button>
          <span>💡 Chọn 1 thẻ ở cột trái và 1 thẻ tương ứng ở cột phải để nối liên kết!</span>
        </div>

      </div>

    </div>
  );
};
