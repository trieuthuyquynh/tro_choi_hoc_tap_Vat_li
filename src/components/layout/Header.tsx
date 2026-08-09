import React, { useState } from 'react';
import { UserProfile, GradeLevel } from '../../types';
import { Atom, BookOpen, Trophy, Users, Sparkles, LogIn, LogOut, ShieldCheck, GraduationCap, Volume2, VolumeX, PlusCircle, CheckCircle2 } from 'lucide-react';
import { sound } from '../../utils/audio';

interface HeaderProps {
  currentUser: UserProfile | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedGrade: GradeLevel;
  setSelectedGrade: (grade: GradeLevel) => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onSwitchUserQuick: (role: 'admin' | 'teacher' | 'student') => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  activeTab,
  setActiveTab,
  selectedGrade,
  setSelectedGrade,
  onOpenAuth,
  onLogout,
  onSwitchUserQuick
}) => {
  const [isMuted, setIsMuted] = useState(sound.getMuted());
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);

  const toggleSound = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
    sound.playClick();
  };

  const navItems = [
    { id: 'games', label: 'Đấu Trường Vật Lí', icon: Atom, badge: '3 Game Modes' },
    { id: 'curriculum', label: 'Chương Trình KNTT', icon: BookOpen },
    { id: 'materials', label: 'Học Liệu & PhET', icon: Sparkles },
    { id: 'classes', label: 'Lớp Học Của Tôi', icon: Users },
    { id: 'leaderboard', label: 'Bảng Vinh Danh', icon: Trophy },
  ];

  // Nếu là giáo viên hoặc admin, hiển thị thêm tab Soạn đề / Ngân hàng câu hỏi
  if (currentUser?.role === 'teacher' || currentUser?.role === 'admin') {
    navItems.push({ id: 'teacher-hub', label: 'Quản Trị & Soạn Đề', icon: ShieldCheck, badge: 'Teacher' });
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-[#080C16]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('games')}>
            <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/30">
              <Atom className="w-7 h-7 text-white animate-spin-slow" />
              <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-[#080C16] animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-cyan-400 font-display">
                  VẬT LÍ MASTER
                </span>
                <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 uppercase">
                  SGK KNTT
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">Trò chơi học tập THPT 10 - 11 - 12</p>
            </div>
          </div>

          {/* Chọn nhanh Khối Lớp */}
          <div className="hidden md:flex items-center p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-inner">
            {([10, 11, 12] as GradeLevel[]).map((grade) => (
              <button
                key={grade}
                onClick={() => {
                  setSelectedGrade(grade);
                  sound.playClick();
                }}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${
                  selectedGrade === grade
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25 scale-105'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                Khối {grade}
              </button>
            ))}
          </div>

          {/* Thanh Menu Chính */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    sound.playClick();
                  }}
                  className={`relative px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
                    isActive
                      ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                  {item.label}
                  {item.badge && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Cụm Tiện ích & Tài khoản Người dùng */}
          <div className="flex items-center gap-3">
            
            {/* Nút Bật/Tắt Âm thanh */}
            <button
              onClick={toggleSound}
              title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
            </button>

            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                  className="flex items-center gap-2.5 p-1.5 pr-3 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition-all"
                >
                  <img
                    src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                    alt={currentUser.full_name}
                    className="w-8 h-8 rounded-xl object-cover ring-1 ring-cyan-500/30"
                  />
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-bold text-slate-100 max-w-[120px] truncate">
                      {currentUser.full_name}
                    </p>
                    <p className="text-[10px] font-semibold text-cyan-400 uppercase tracking-wider">
                      {currentUser.role === 'admin' ? 'Quản Trị Viên' : currentUser.role === 'teacher' ? 'Giáo Viên' : 'Học Sinh'}
                    </p>
                  </div>
                </button>

                {/* Dropdown Đổi quyền nhanh để Thầy/Cô test mọi góc nhìn */}
                {showRoleDropdown && (
                  <div className="absolute right-0 mt-2 w-72 p-3 rounded-2xl bg-[#0F172A] border border-slate-700 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="border-b border-slate-800 pb-2 mb-2">
                      <p className="text-xs text-slate-400">Đang đăng nhập với email:</p>
                      <p className="text-xs font-bold text-slate-200 truncate">{currentUser.email}</p>
                    </div>

                    <div className="space-y-1 mb-3">
                      <p className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider px-1">Chuyển vai trò test:</p>
                      
                      <button
                        onClick={() => {
                          onSwitchUserQuick('student');
                          setShowRoleDropdown(false);
                          sound.playClick();
                        }}
                        className={`w-full flex items-center justify-between p-2 rounded-xl text-xs font-semibold ${
                          currentUser.role === 'student' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-cyan-400" /> Học Sinh (Khối 11)
                        </span>
                        {currentUser.role === 'student' && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />}
                      </button>

                      <button
                        onClick={() => {
                          onSwitchUserQuick('teacher');
                          setShowRoleDropdown(false);
                          sound.playClick();
                        }}
                        className={`w-full flex items-center justify-between p-2 rounded-xl text-xs font-semibold ${
                          currentUser.role === 'teacher' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-amber-400" /> Giáo Viên (Soạn đề & Quản lý lớp)
                        </span>
                        {currentUser.role === 'teacher' && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />}
                      </button>

                      <button
                        onClick={() => {
                          onSwitchUserQuick('admin');
                          setShowRoleDropdown(false);
                          sound.playClick();
                        }}
                        className={`w-full flex items-center justify-between p-2 rounded-xl text-xs font-semibold ${
                          currentUser.role === 'admin' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-rose-400" /> Quản Trị Hệ Thống (Admin)
                        </span>
                        {currentUser.role === 'admin' && <CheckCircle2 className="w-3.5 h-3.5 text-rose-400" />}
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        setShowRoleDropdown(false);
                        onLogout();
                        sound.playClick();
                      }}
                      className="w-full flex items-center justify-center gap-2 p-2 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20 text-xs font-bold transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Đăng Xuất
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => {
                  onOpenAuth();
                  sound.playClick();
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/25 transition-all"
              >
                <LogIn className="w-4 h-4" />
                Đăng Nhập / Đăng Ký
              </button>
            )}

          </div>

        </div>

        {/* Mobile Navigation bar */}
        <div className="flex lg:hidden overflow-x-auto py-2.5 gap-2 border-t border-slate-800/60 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  sound.playClick();
                }}
                className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  isActive
                    ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-white bg-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
};
