import React from 'react';
import { Atom, Heart, Sparkles, BookOpen, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-slate-800/80 bg-[#070B14] py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Cột 1: Brand & Giới thiệu */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
                <Atom className="w-5 h-5" />
              </div>
              <span className="text-lg font-black text-white font-display tracking-tight">
                VẬT LÍ MASTER
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              Hệ thống trò chơi học tập và ôn tập môn Vật Lí Trung học phổ thông bám sát chương trình
              bộ sách giáo khoa <strong>"Kết nối tri thức với cuộc sống"</strong> (Khối 10, 11, 12).
            </p>
            <div className="flex items-center gap-2 pt-1 text-[11px] text-cyan-400 font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> 3 Dạng Trò Chơi: Trắc nghiệm 4 đáp án, Đúng/Sai THPT mới, Nối từ công thức.
            </div>
          </div>

          {/* Cột 2: Danh mục kiến thức */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Chương Trình KNTT</h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>• Vật lí 10: Động học & Động lực học</li>
              <li>• Vật lí 11: Dao động, Sóng & Mạch điện</li>
              <li>• Vật lí 12: Nhiệt, Khí lí tưởng & Hạt nhân</li>
            </ul>
          </div>

          {/* Cột 3: Công nghệ & Triển khai */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Công Nghệ Nền Tảng</h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>• React 18 + Vite + TypeScript</li>
              <li>• Supabase PostgreSQL Database & Auth</li>
              <li>• KaTeX Render Công Thức Toán Lý</li>
              <li>• Web Audio API & Canvas Confetti</li>
            </ul>
          </div>

        </div>

        <div className="border-t border-slate-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 VẬT LÍ MASTER - Bộ sách Kết Nối Tri Thức Với Cuộc Sống. Giữ toàn quyền.</p>
          <p className="flex items-center gap-1">
            Xây dựng với tâm huyết dành cho Giáo viên & Học sinh THPT <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          </p>
        </div>

      </div>
    </footer>
  );
};
