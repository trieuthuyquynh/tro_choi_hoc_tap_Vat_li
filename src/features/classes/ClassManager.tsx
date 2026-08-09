import React, { useState } from 'react';
import { ClassRoom, GradeLevel, UserProfile } from '../../types';
import { dbService } from '../../lib/supabase';
import { sound } from '../../utils/audio';
import { Users, Plus, Key, GraduationCap, Copy, Check, BookOpen, ShieldCheck, ArrowRight } from 'lucide-react';

interface ClassManagerProps {
  selectedGrade: GradeLevel;
  currentUser: UserProfile | null;
}

export const ClassManager: React.FC<ClassManagerProps> = ({
  selectedGrade,
  currentUser
}) => {
  const [classes, setClasses] = useState<ClassRoom[]>(() => dbService.getClasses());
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Form tạo lớp mới
  const [className, setClassName] = useState('');
  const [classGrade, setClassGrade] = useState<GradeLevel>(selectedGrade);
  const [customCode, setCustomCode] = useState('');

  // Form nhập mã lớp
  const [joinCode, setJoinCode] = useState('');
  const [joinSuccessMessage, setJoinSuccessMessage] = useState('');

  const filteredClasses = classes.filter(c => c.grade === selectedGrade);

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!className) return;

    const generatedCode = customCode.trim() || `PHYS-${classGrade}A${Math.floor(Math.random() * 9 + 1)}-${Date.now().toString().slice(-4)}`;

    const newCls = dbService.addClass({
      name: className,
      grade: classGrade,
      class_code: generatedCode.toUpperCase(),
      teacher_id: currentUser?.id || 'teacher-01',
      teacher_name: currentUser?.full_name || 'Giáo viên Vật Lí',
      academic_year: '2026-2027',
      student_count: 1
    });

    setClasses(prev => [...prev, newCls]);
    setShowCreateModal(false);
    setClassName('');
    setCustomCode('');
    sound.playVictory();
  };

  const handleJoinClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode) return;

    const found = classes.find(c => c.class_code.toLowerCase() === joinCode.trim().toLowerCase());
    if (found) {
      setJoinSuccessMessage(`🎉 Chúc mừng bạn đã tham gia thành công lớp: "${found.name}"!`);
      sound.playVictory();
      setTimeout(() => {
        setShowJoinModal(false);
        setJoinSuccessMessage('');
        setJoinCode('');
      }, 1500);
    } else {
      sound.playWrong();
      alert('Không tìm thấy mã lớp học này trong hệ thống. Vui lòng kiểm tra lại!');
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    sound.playClick();
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-8">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0F172A] border border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold font-display uppercase tracking-wider mb-1">
            <Users className="w-4 h-4" /> Hệ Thống Quản Lý Lớp Học & Mã Tham Gia
          </div>
          <h2 className="text-2xl font-black text-white font-display">
            Các Lớp Học Vật Lí Khối {selectedGrade}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Học sinh tham gia bằng mã code, giáo viên giao bài tập trò chơi và theo dõi kết quả
          </p>
        </div>

        {/* Nút Hành Động */}
        <div className="flex items-center gap-3">
          
          <button
            onClick={() => {
              setShowJoinModal(true);
              sound.playClick();
            }}
            className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 flex items-center gap-2 transition-all"
          >
            <Key className="w-4 h-4 text-cyan-400" /> Nhập Mã Vào Lớp
          </button>

          {(currentUser?.role === 'teacher' || currentUser?.role === 'admin') && (
            <button
              onClick={() => {
                setShowCreateModal(true);
                sound.playClick();
              }}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/25 flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4" /> Tạo Lớp Học Mới
            </button>
          )}

        </div>
      </div>

      {/* Grid Danh Sách Lớp Học */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClasses.map((cls) => (
          <div
            key={cls.id}
            className="p-6 rounded-3xl bg-[#0F172A] border border-slate-800 hover:border-cyan-500/40 shadow-xl transition-all space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-[10px] font-bold border border-cyan-500/20">
                  Khối {cls.grade} • Năm học {cls.academic_year}
                </span>

                <div className="flex items-center gap-1 text-xs text-slate-400 font-semibold">
                  <Users className="w-3.5 h-3.5 text-cyan-400" /> {cls.student_count || 38} Học sinh
                </div>
              </div>

              <h3 className="text-lg font-black text-white font-display">
                {cls.name}
              </h3>

              <p className="text-xs text-slate-400">
                Phụ trách giảng dạy: <strong className="text-slate-200">{cls.teacher_name}</strong>
              </p>

              {/* Mã Lớp Học */}
              <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500">Mã Lớp Tham Gia:</p>
                  <p className="text-sm font-black text-cyan-400 font-mono tracking-wider">{cls.class_code}</p>
                </div>

                <button
                  onClick={() => handleCopyCode(cls.class_code)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 transition-colors"
                  title="Sao chép mã lớp"
                >
                  {copiedCode === cls.class_code ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400">Đã giao 5 bộ trò chơi</span>
              <span className="text-cyan-400 font-bold hover:underline cursor-pointer flex items-center gap-1">
                Xem chi tiết <ArrowRight className="w-3 h-3" />
              </span>
            </div>

          </div>
        ))}
      </div>

      {/* Modal Tạo Lớp Học Mới */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-md p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-slate-700 shadow-2xl">
            
            <h3 className="text-xl font-black text-white font-display mb-1">
              Tạo Lớp Học Vật Lí Mới
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Hệ thống sẽ tạo mã tham gia lớp để học sinh tự do nhập mã vào lớp
            </p>

            <form onSubmit={handleCreateClass} className="space-y-4">
              
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Tên lớp học</label>
                <input
                  type="text"
                  required
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="e.g. 10A1 - Vật Lí Chuyên Đề"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Khối lớp</label>
                <div className="grid grid-cols-3 gap-2">
                  {([10, 11, 12] as GradeLevel[]).map((g) => (
                    <button
                      type="button"
                      key={g}
                      onClick={() => setClassGrade(g)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                        classGrade === g
                          ? 'bg-cyan-500 text-white border-cyan-400 shadow-md'
                          : 'bg-slate-900 text-slate-400 border-slate-800'
                      }`}
                    >
                      Khối {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Mã lớp tùy chỉnh (Tùy chọn)</label>
                <input
                  type="text"
                  value={customCode}
                  onChange={(e) => setCustomCode(e.target.value)}
                  placeholder="e.g. PHYS-10A1-KNTT"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm uppercase outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="w-1/2 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs shadow-lg shadow-cyan-500/25"
                >
                  Xác Nhận Tạo Lớp
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Modal Nhập Mã Vào Lớp */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-md p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-cyan-500/30 shadow-2xl">
            
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 mb-3">
                <Key className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black text-white font-display">
                Tham Gia Lớp Học Vật Lí
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Nhập mã code do Giáo viên bộ môn cung cấp (e.g. PHYS-10A1-KNTT)
              </p>
            </div>

            {joinSuccessMessage ? (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold text-center">
                {joinSuccessMessage}
              </div>
            ) : (
              <form onSubmit={handleJoinClass} className="space-y-4">
                <div>
                  <input
                    type="text"
                    required
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value)}
                    placeholder="NHẬP MÃ LỚP VÍ DỤ: PHYS-10A1-KNTT"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-cyan-300 text-center font-mono font-bold text-sm tracking-wider uppercase outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowJoinModal(false)}
                    className="w-1/2 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs shadow-lg shadow-cyan-500/25"
                  >
                    Vào Lớp Ngay
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
