import React, { useState, useMemo } from 'react';
import { GradeLevel, UserProfile } from '../../types';
import { CHAPTERS_DATA, LESSONS_DATA, MULTIPLE_CHOICE_QUESTIONS, TRUE_FALSE_QUESTIONS, MATCHING_QUESTIONS } from '../../data/physicsCurriculumData';
import { QuizGame } from './QuizGame';
import { TrueFalseGame } from './TrueFalseGame';
import { MatchingGame } from './MatchingGame';
import { sound } from '../../utils/audio';
import { 
  Atom, ShieldQuestion, Sparkles, BookOpen, Play, CheckCircle, Flame, 
  GraduationCap, Layers, Filter, Zap, Target, ArrowRight 
} from 'lucide-react';

interface GameHubProps {
  selectedGrade: GradeLevel;
  setSelectedGrade: (grade: GradeLevel) => void;
  currentUser: UserProfile | null;
  onViewLeaderboard: () => void;
}

export const GameHub: React.FC<GameHubProps> = ({
  selectedGrade,
  setSelectedGrade,
  currentUser,
  onViewLeaderboard
}) => {
  const [activeGameMode, setActiveGameMode] = useState<'hub' | 'quiz' | 'true_false' | 'matching'>('hub');
  const [selectedChapterId, setSelectedChapterId] = useState<string>('all');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('all');

  const gradeChapters = useMemo(() => {
    return CHAPTERS_DATA.filter(c => c.grade === selectedGrade);
  }, [selectedGrade]);

  const gradeLessons = useMemo(() => {
    if (selectedChapterId === 'all') {
      return LESSONS_DATA.filter(l => l.grade === selectedGrade);
    }
    return LESSONS_DATA.filter(l => l.chapter_id === selectedChapterId);
  }, [selectedGrade, selectedChapterId]);

  // Đếm số câu hỏi tương ứng theo bộ lọc
  const questionsCountInScope = useMemo(() => {
    let mcqs = MULTIPLE_CHOICE_QUESTIONS.filter(q => q.grade === selectedGrade || !q.grade);
    let tfqs = TRUE_FALSE_QUESTIONS.filter(q => q.grade === selectedGrade || !q.grade);
    let matchqs = MATCHING_QUESTIONS.filter(q => q.grade === selectedGrade || q.id.includes(String(selectedGrade)));

    if (selectedLessonId !== 'all') {
      mcqs = mcqs.filter(q => q.lesson_id === selectedLessonId);
      tfqs = tfqs.filter(q => q.lesson_id === selectedLessonId);
    } else if (selectedChapterId !== 'all') {
      const lesIds = LESSONS_DATA.filter(l => l.chapter_id === selectedChapterId).map(l => l.id);
      mcqs = mcqs.filter(q => lesIds.includes(q.lesson_id));
      tfqs = tfqs.filter(q => lesIds.includes(q.lesson_id));
    }

    return {
      mcqCount: mcqs.length,
      tfqCount: tfqs.length,
      matchCount: matchqs.length
    };
  }, [selectedGrade, selectedChapterId, selectedLessonId]);

  const currentChapterObj = gradeChapters.find(c => c.id === selectedChapterId);
  const currentLessonObj = LESSONS_DATA.find(l => l.id === selectedLessonId);

  // Nếu đang trong một trò chơi cụ thể
  if (activeGameMode === 'quiz') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => {
            setActiveGameMode('hub');
            sound.playClick();
          }}
          className="text-xs font-bold text-cyan-400 hover:underline flex items-center gap-1.5 p-2"
        >
          ← Quay lại Trung tâm Trò chơi
        </button>
        <QuizGame
          selectedGrade={selectedGrade}
          initialChapterId={selectedChapterId}
          initialLessonId={selectedLessonId}
          currentUser={currentUser}
          onFinishGame={() => {
            setActiveGameMode('hub');
            onViewLeaderboard();
          }}
        />
      </div>
    );
  }

  if (activeGameMode === 'true_false') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => {
            setActiveGameMode('hub');
            sound.playClick();
          }}
          className="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1.5 p-2"
        >
          ← Quay lại Trung tâm Trò chơi
        </button>
        <TrueFalseGame
          selectedGrade={selectedGrade}
          initialChapterId={selectedChapterId}
          initialLessonId={selectedLessonId}
          currentUser={currentUser}
          onFinishGame={() => {
            setActiveGameMode('hub');
            onViewLeaderboard();
          }}
        />
      </div>
    );
  }

  if (activeGameMode === 'matching') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => {
            setActiveGameMode('hub');
            sound.playClick();
          }}
          className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1.5 p-2"
        >
          ← Quay lại Trung tâm Trò chơi
        </button>
        <MatchingGame
          selectedGrade={selectedGrade}
          initialChapterId={selectedChapterId}
          initialLessonId={selectedLessonId}
          currentUser={currentUser}
          onFinishGame={() => {
            setActiveGameMode('hub');
            onViewLeaderboard();
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-10">
      
      {/* Banner Chào Mừng & Hero Section */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-10 bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-slate-800 shadow-2xl">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold font-display">
            <Sparkles className="w-3.5 h-3.5" />
            NỀN TẢNG ÔN TẬP VẬT LÍ THPT CHUẨN SGK KẾT NỐI TRI THỨC
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight font-display leading-tight">
            Khám Phá Vũ Trụ Vật Lí <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400">
              Qua 3 Đấu Trường Trò Chơi Tương Tác
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Học Vật lí 10, 11, 12 không còn khô khan. Rèn luyện tư duy trắc nghiệm 4 đáp án, 
            câu hỏi đúng sai chuẩn cấu trúc kỳ thi tốt nghiệp THPT mới, và nối từ công thức siêu tốc.
          </p>

          {/* Chọn nhanh Khối Lớp */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Đang chọn ôn tập:</span>
            {([10, 11, 12] as GradeLevel[]).map((grade) => (
              <button
                key={grade}
                onClick={() => {
                  setSelectedGrade(grade);
                  setSelectedChapterId('all');
                  setSelectedLessonId('all');
                  sound.playClick();
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedGrade === grade
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 scale-105'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Vật Lí Khối {grade} (KNTT)
              </button>
            ))}
          </div>
        </div>

        {/* Trang trí background */}
        <div className="absolute right-0 bottom-0 opacity-15 pointer-events-none translate-x-12 translate-y-12">
          <Atom className="w-96 h-96 text-cyan-400 animate-spin-slow" />
        </div>
      </div>

      {/* BỘ LỌC PHÂN CẤP: CHỌN KHỐI LỚP -> CHƯƠNG HỌC -> BÀI HỌC */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-cyan-500/30 shadow-xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Filter className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white font-display">
                Bộ Lọc Phân Cấp Bài Học & Khối Lớp
              </h3>
              <p className="text-xs text-slate-400">Chọn chương và bài học cụ thể trước khi bấm vào trò chơi</p>
            </div>
          </div>

          {/* Badge tóm tắt phạm vi đang chọn */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold font-display">
            <Target className="w-4 h-4 text-cyan-400" />
            <span>
              Lớp {selectedGrade}
              {selectedChapterId !== 'all' && currentChapterObj ? ` • Chương ${currentChapterObj.chapter_number}` : ' • Tất cả chương'}
              {selectedLessonId !== 'all' && currentLessonObj ? ` • Bài ${currentLessonObj.lesson_number}` : ''}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* 1. Khối Lớp */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
              <GraduationCap className="w-4 h-4 text-cyan-400" /> 1. Khối Lớp:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {([10, 11, 12] as GradeLevel[]).map((g) => (
                <button
                  key={g}
                  onClick={() => {
                    setSelectedGrade(g);
                    setSelectedChapterId('all');
                    setSelectedLessonId('all');
                    sound.playClick();
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                    selectedGrade === g
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-cyan-400 shadow-md shadow-cyan-500/20'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  Lớp {g}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Chương Học */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
              <Layers className="w-4 h-4 text-blue-400" /> 2. Chương Học:
            </label>
            <select
              value={selectedChapterId}
              onChange={(e) => {
                setSelectedChapterId(e.target.value);
                setSelectedLessonId('all');
                sound.playClick();
              }}
              className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-medium focus:outline-none focus:border-cyan-500 transition-colors"
            >
              <option value="all">🌟 Tất Cả Các Chương (Toàn khối {selectedGrade})</option>
              {gradeChapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Chương {ch.chapter_number}: {ch.title}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Bài Học Cụ Thể */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
              <BookOpen className="w-4 h-4 text-indigo-400" /> 3. Bài Học Cụ Thể:
            </label>
            <select
              value={selectedLessonId}
              onChange={(e) => {
                setSelectedLessonId(e.target.value);
                sound.playClick();
              }}
              className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-medium focus:outline-none focus:border-cyan-500 transition-colors"
            >
              <option value="all">
                {selectedChapterId === 'all' 
                  ? '📑 Tất Cả Các Bài trong Khối ' + selectedGrade 
                  : '📑 Tất Cả Các Bài trong Chương đang chọn'}
              </option>
              {gradeLessons.map((les) => (
                <option key={les.id} value={les.id}>
                  Bài {les.lesson_number}: {les.title}
                </option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* 3 THẺ ĐẤU TRƯỜNG TRÒ CHƠI CHÍNH */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white font-display flex items-center gap-2.5">
              <Flame className="w-6 h-6 text-orange-400" />
              Chọn Chế Độ Trò Chơi Vật Lí
            </h2>
            <p className="text-xs text-slate-400">
              Trò chơi sẽ áp dụng đúng bài học / chương đang chọn ở trên
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* 1. Trắc nghiệm 4 đáp án */}
          <div className="relative group rounded-3xl p-6 bg-gradient-to-b from-[#0F172A] to-[#131B2E] border border-cyan-500/30 hover:border-cyan-400 shadow-xl hover:shadow-cyan-500/10 transition-all duration-300 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                  <Atom className="w-7 h-7" />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-[10px] font-bold border border-cyan-500/20">
                  DẠNG 1: 4 ĐÁP ÁN
                </span>
              </div>

              <div>
                <h3 className="text-lg font-black text-white font-display">Đấu Trường Trắc Nghiệm</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Luyện tập trắc nghiệm kinh điển với timer đếm ngược, combo streak điểm thưởng và công thức KaTeX sắc nét.
                </p>
              </div>

              <div className="space-y-2 py-2 border-y border-slate-800/80 text-xs text-slate-300">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Số câu khả dụng:</span>
                  <span className="font-bold text-cyan-400">{questionsCountInScope.mcqCount} câu</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> Tự chọn 5, 10, 20 câu hoặc Tất cả
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> Xáo trộn ngẫu nhiên chống nhìn bài
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setActiveGameMode('quiz');
                sound.playClick();
              }}
              className="mt-6 w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 group-hover:translate-y-[-2px] transition-all"
            >
              <Play className="w-4 h-4 fill-white" /> Tham Gia Đấu Trường
            </button>
          </div>

          {/* 2. Đúng / Sai */}
          <div className="relative group rounded-3xl p-6 bg-gradient-to-b from-[#0F172A] to-[#131B2E] border border-amber-500/30 hover:border-amber-400 shadow-xl hover:shadow-amber-500/10 transition-all duration-300 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                  <ShieldQuestion className="w-7 h-7" />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 text-[10px] font-bold border border-amber-500/20">
                  DẠNG 2: ĐÚNG / SAI
                </span>
              </div>

              <div>
                <h3 className="text-lg font-black text-white font-display">Phòng Thí Nghiệm Đúng/Sai</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Thiết kế chuẩn cấu trúc đề thi tốt nghiệp THPT mới với 4 nhận định $a, b, c, d$ và tính điểm bậc thang chính xác.
                </p>
              </div>

              <div className="space-y-2 py-2 border-y border-slate-800/80 text-xs text-slate-300">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Số bài tập lớn:</span>
                  <span className="font-bold text-amber-400">{questionsCountInScope.tfqCount} bài</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-amber-400" /> Chuẩn cấu trúc THPT 2025-2026
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-amber-400" /> Đánh giá 4 ý a, b, c, d phân hóa
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setActiveGameMode('true_false');
                sound.playClick();
              }}
              className="mt-6 w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold text-xs shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 group-hover:translate-y-[-2px] transition-all"
            >
              <Play className="w-4 h-4 fill-white" /> Thử Thách Đúng / Sai
            </button>
          </div>

          {/* 3. Nối từ / Ghép cặp */}
          <div className="relative group rounded-3xl p-6 bg-gradient-to-b from-[#0F172A] to-[#131B2E] border border-emerald-500/30 hover:border-emerald-400 shadow-xl hover:shadow-emerald-500/10 transition-all duration-300 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-7 h-7" />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
                  DẠNG 3: NỐI TỪ
                </span>
              </div>

              <div>
                <h3 className="text-lg font-black text-white font-display">Ghép Đôi Khái Niệm & Công Thức</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Trò chơi tương tác ghép nối đại lượng - đơn vị, hiện tượng - bản chất vật lí với hiệu ứng laser điện quang rực rỡ.
                </p>
              </div>

              <div className="space-y-2 py-2 border-y border-slate-800/80 text-xs text-slate-300">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Bộ thẻ ghép đôi:</span>
                  <span className="font-bold text-emerald-400">{questionsCountInScope.matchCount} bộ</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Nối Đại lượng $\leftrightarrow$ Đơn vị SI
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Nối Hiện tượng $\leftrightarrow$ Bản chất
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setActiveGameMode('matching');
                sound.playClick();
              }}
              className="mt-6 w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 group-hover:translate-y-[-2px] transition-all"
            >
              <Play className="w-4 h-4 fill-white" /> Bắt Đầu Ghép Cặp
            </button>
          </div>

        </div>
      </div>

      {/* DANH SÁCH CHI TIẾT CÁC CHƯƠNG & BÀI HỌC SGK KNTT */}
      <div className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-black text-white font-display flex items-center gap-2.5">
          <BookOpen className="w-6 h-6 text-cyan-400" />
          Chương Trình Khung Vật Lí Khối {selectedGrade} (SGK Kết Nối Tri Thức)
        </h2>
        <p className="text-xs text-slate-400">Bấm trực tiếp vào từng bài học bên dưới để vào chơi ngay</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gradeChapters.map((ch) => {
            const lessons = LESSONS_DATA.filter(l => l.chapter_id === ch.id);
            return (
              <div key={ch.id} className="p-6 rounded-3xl bg-[#0F172A] border border-slate-800 space-y-4 hover:border-slate-700 transition-all">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                      Chương {ch.chapter_number}
                    </span>
                    <h3 className="text-base font-bold text-white mt-1">{ch.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{ch.description}</p>
                  </div>
                </div>

                {/* Danh sách bài học của chương */}
                <div className="space-y-2 pt-2 border-t border-slate-800/60">
                  {lessons.map((les) => (
                    <div
                      key={les.id}
                      className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-cyan-500/40 transition-colors"
                    >
                      <div className="pr-3">
                        <p className="text-xs font-bold text-slate-200">
                          Bài {les.lesson_number}: {les.title}
                        </p>
                        <p className="text-[11px] text-slate-400 line-clamp-1">{les.summary}</p>
                      </div>

                      {/* 3 Nút chơi nhanh cho bài này */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          title="Trắc nghiệm 4 đáp án"
                          onClick={() => {
                            setSelectedChapterId(ch.id);
                            setSelectedLessonId(les.id);
                            setActiveGameMode('quiz');
                            sound.playClick();
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500 text-cyan-400 hover:text-white border border-cyan-500/30 text-[11px] font-bold transition-all"
                        >
                          ⚡ Trắc nghiệm
                        </button>
                        
                        <button
                          title="Đúng / Sai"
                          onClick={() => {
                            setSelectedChapterId(ch.id);
                            setSelectedLessonId(les.id);
                            setActiveGameMode('true_false');
                            sound.playClick();
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500 text-amber-400 hover:text-white border border-amber-500/30 text-[11px] font-bold transition-all"
                        >
                          🛡️ Đúng/Sai
                        </button>

                        <button
                          title="Ghép đôi khái niệm"
                          onClick={() => {
                            setSelectedChapterId(ch.id);
                            setSelectedLessonId(les.id);
                            setActiveGameMode('matching');
                            sound.playClick();
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-white border border-emerald-500/30 text-[11px] font-bold transition-all"
                        >
                          🔗 Ghép đôi
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
