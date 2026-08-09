import React, { useState } from 'react';
import { GradeLevel, Chapter, Lesson } from '../../types';
import { CHAPTERS_DATA, LESSONS_DATA } from '../../data/physicsCurriculumData';
import { Formula, PhysicsText } from '../../components/common/Formula';
import { sound } from '../../utils/audio';
import { BookOpen, Sparkles, GraduationCap, Play, Target, CheckCircle2, ChevronRight } from 'lucide-react';

interface CurriculumViewProps {
  selectedGrade: GradeLevel;
  setSelectedGrade: (grade: GradeLevel) => void;
  onPlayLesson: (lessonId: string) => void;
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  selectedGrade,
  setSelectedGrade,
  onPlayLesson
}) => {
  const chapters = CHAPTERS_DATA.filter(c => c.grade === selectedGrade);
  const lessons = LESSONS_DATA.filter(l => l.grade === selectedGrade);
  const [activeLesson, setActiveLesson] = useState<Lesson>(lessons[0] || LESSONS_DATA[0]);

  return (
    <div className="space-y-8">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0F172A] border border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold font-display uppercase tracking-wider mb-1">
            <BookOpen className="w-4 h-4" /> Khung Chương Trình Chuẩn Bộ Giáo Dục & Đào Tạo
          </div>
          <h2 className="text-2xl font-black text-white font-display">
            Vật Lí THPT - Bộ Sách Kết Nối Tri Thức Với Cuộc Sống
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Cấu trúc phân phối theo Khối Lớp $\rightarrow$ Chương $\rightarrow$ Bài học $\rightarrow$ Công thức KaTeX
          </p>
        </div>

        {/* Nút Chọn Lớp 10, 11, 12 */}
        <div className="flex items-center p-1.5 rounded-2xl bg-slate-900 border border-slate-800 shrink-0">
          {([10, 11, 12] as GradeLevel[]).map((g) => (
            <button
              key={g}
              onClick={() => {
                setSelectedGrade(g);
                const firstLes = LESSONS_DATA.find(l => l.grade === g);
                if (firstLes) setActiveLesson(firstLes);
                sound.playClick();
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                selectedGrade === g
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Lớp {g}
            </button>
          ))}
        </div>
      </div>

      {/* Cấu trúc 2 Cột: Cột Trái Danh Sách Chương Bài & Cột Phải Chi Tiết */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Cột Trái: Cây Kiến Thức (5 Cột) */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider px-1">
            Danh Sách Các Chương & Bài Học:
          </h3>

          <div className="space-y-4">
            {chapters.map((ch) => {
              const chLessons = lessons.filter(l => l.chapter_id === ch.id);
              return (
                <div key={ch.id} className="p-4 rounded-3xl bg-[#0F172A] border border-slate-800 space-y-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                      Chương {ch.chapter_number}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-1">{ch.title}</h4>
                  </div>

                  <div className="space-y-1.5">
                    {chLessons.map((les) => {
                      const isSelected = activeLesson.id === les.id;
                      return (
                        <button
                          key={les.id}
                          onClick={() => {
                            setActiveLesson(les);
                            sound.playClick();
                          }}
                          className={`w-full p-3 rounded-2xl text-left text-xs font-semibold flex items-center justify-between border transition-all ${
                            isSelected
                              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-md shadow-cyan-500/10'
                              : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <span className="truncate pr-2">
                            Bài {les.lesson_number}: {les.title}
                          </span>
                          <ChevronRight className={`w-4 h-4 shrink-0 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cột Phải: Nội Dung Chi Tiết Bài Học Đang Chọn (7 Cột) */}
        <div className="lg:col-span-7">
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-slate-800 space-y-6 shadow-xl sticky top-28">
            
            {/* Header bài học */}
            <div className="border-b border-slate-800/80 pb-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-bold font-display">
                  VẬT LÍ {selectedGrade} • BÀI HỌC SỐ {activeLesson.lesson_number}
                </span>

                <button
                  onClick={() => onPlayLesson(activeLesson.id)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/25 flex items-center gap-1.5 transition-all"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  Vào Trò Chơi Ôn Tập
                </button>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white font-display">
                {activeLesson.title}
              </h2>
            </div>

            {/* Tóm tắt lý thuyết */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" /> Tóm Tắt Lý Thuyết Trọng Tâm
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
                <PhysicsText text={activeLesson.summary} />
              </p>
            </div>

            {/* Công thức Vật lí KaTeX cốt lõi */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Hệ Thống Công Thức KaTeX Cần Ghi Nhớ
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeLesson.key_formulas.map((formula, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800/90 text-center flex items-center justify-center text-cyan-300 font-medium text-sm shadow-inner"
                  >
                    <Formula math={formula} block />
                  </div>
                ))}
              </div>
            </div>

            {/* Mục tiêu cần đạt */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Target className="w-4 h-4" /> Yêu Cầu Cần Đạt (Theo Chuẩn GDPT 2018)
              </h4>

              <div className="space-y-2">
                {activeLesson.objectives.map((obj, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
