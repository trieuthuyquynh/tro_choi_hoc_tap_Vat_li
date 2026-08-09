import React, { useState } from 'react';
import { GradeLevel, UserProfile } from '../../types';
import { CHAPTERS_DATA, LESSONS_DATA } from '../../data/physicsCurriculumData';
import { QuizGame } from './QuizGame';
import { TrueFalseGame } from './TrueFalseGame';
import { MatchingGame } from './MatchingGame';
import { sound } from '../../utils/audio';
import { Atom, ShieldQuestion, Sparkles, BookOpen, Play, CheckCircle, Flame, Star, Trophy, Award } from 'lucide-react';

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
  const [selectedLessonId, setSelectedLessonId] = useState<string | undefined>(undefined);

  const gradeChapters = CHAPTERS_DATA.filter(c => c.grade === selectedGrade);
  const gradeLessons = LESSONS_DATA.filter(l => l.grade === selectedGrade);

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
          lessonId={selectedLessonId}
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

      {/* 3 Thẻ Đấu Trường Trò Chơi Chính */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white font-display flex items-center gap-2.5">
              <Flame className="w-6 h-6 text-orange-400" />
              Chọn Chế Độ Trò Chơi Vật Lí
            </h2>
            <p className="text-xs text-slate-400">3 Dạng câu hỏi được thiết kế theo đúng chuẩn yêu cầu sư phạm</p>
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
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> Có đếm ngược thời gian (Timer)
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> Chuỗi combo điểm thưởng liên tiếp
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-cyan-400" /> Lời giải phương pháp vật lí chi tiết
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
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-amber-400" /> Chuẩn cấu trúc THPT Quốc gia 2025-2026
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-amber-400" /> Đánh giá 4 ý a, b, c, d phân hóa
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-amber-400" /> Giải thích bản chất từng nhận định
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
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Nối Đại lượng $\leftrightarrow$ Đơn vị SI
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Nối Hiện tượng $\leftrightarrow$ Bản chất
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Hiệu ứng âm thanh điện tử vui nhộn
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

      {/* Luyện Tập Theo Từng Chương SGK KNTT Khối đã chọn */}
      <div className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-black text-white font-display flex items-center gap-2.5">
          <BookOpen className="w-6 h-6 text-cyan-400" />
          Các Chương Học Vật Lí Khối {selectedGrade} (SGK Kết Nối Tri Thức)
        </h2>
        <p className="text-xs text-slate-400">Chọn từng bài học để ôn tập tập trung</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gradeChapters.map((ch) => {
            const lessons = gradeLessons.filter(l => l.chapter_id === ch.id);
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
                      className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-between hover:border-cyan-500/40 transition-colors"
                    >
                      <div className="pr-3">
                        <p className="text-xs font-bold text-slate-200">
                          Bài {les.lesson_number}: {les.title}
                        </p>
                        <p className="text-[11px] text-slate-400 line-clamp-1">{les.summary}</p>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedLessonId(les.id);
                          setActiveGameMode('quiz');
                          sound.playClick();
                        }}
                        className="px-3 py-1.5 rounded-xl bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500 hover:text-white border border-cyan-500/30 text-xs font-bold shrink-0 transition-all"
                      >
                        Chơi Game
                      </button>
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
