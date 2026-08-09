import React, { useState } from 'react';
import { UserRole, GradeLevel, UserProfile } from '../../types';
import { dbService, SUPER_ADMIN_EMAIL, isSuperAdmin } from '../../lib/supabase';
import { sound } from '../../utils/audio';
import { X, Sparkles, GraduationCap, BookOpen, ShieldCheck, Mail, Lock, User, School } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [grade, setGrade] = useState<GradeLevel>(11);
  const [school, setSchool] = useState('THPT Chu Văn An');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Vui lòng điền đầy đủ Email và Mật khẩu.');
      sound.playWrong();
      return;
    }

    const isLoginAsSuperAdmin = isSuperAdmin(email);

    if (isLogin) {
      // Đăng nhập
      const all = dbService.getAllUsers();
      let found = all.find(u => u.email.toLowerCase() === email.toLowerCase());

      if (found) {
        if (isLoginAsSuperAdmin) {
          found.role = 'admin';
        }
        dbService.setCurrentUser(found);
        sound.playVictory();
        onSuccess(found);
        onClose();
      } else {
        // Nếu là tài khoản mới thử đăng nhập, tự động tạo mới tiện lợi
        const newUser = dbService.registerUser({
          email,
          full_name: isLoginAsSuperAdmin ? 'Cô Triệu Thúy Quỳnh' : email.split('@')[0] || 'Thành Viên Mới',
          role: isLoginAsSuperAdmin ? 'admin' : 'student',
          grade: isLoginAsSuperAdmin ? undefined : 11,
          school: 'THPT'
        });
        sound.playVictory();
        onSuccess(newUser);
        onClose();
      }
    } else {
      // Đăng ký
      if (!fullName) {
        setError('Vui lòng nhập Họ và Tên của bạn.');
        sound.playWrong();
        return;
      }

      const assignedRole: UserRole = isLoginAsSuperAdmin ? 'admin' : (role === 'admin' ? 'teacher' : role);

      const newUser = dbService.registerUser({
        email,
        full_name: fullName,
        role: assignedRole,
        grade: assignedRole === 'student' ? grade : undefined,
        school
      });
      sound.playVictory();
      onSuccess(newUser);
      onClose();
    }
  };

  const isEmailAdmin = isSuperAdmin(email);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-md p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-slate-700 shadow-2xl shadow-cyan-500/10">
        
        {/* Nút Đóng */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Modal */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/25 mb-3">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-2xl font-black text-white font-display">
            {isLogin ? 'Đăng Nhập Hệ Thống' : 'Đăng Ký Tài Khoản'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {isLogin
              ? 'Tham gia đấu trường trò chơi và theo dõi kết quả học tập'
              : 'Tạo tài khoản để thi đấu, lưu bảng điểm và quản lý lớp'}
          </p>
        </div>

        {error && (
          <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Email */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@school.edu.vn"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none"
              />
            </div>
            {isEmailAdmin && (
              <p className="text-[11px] text-rose-400 font-bold mt-1 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Nhận diện Tài khoản Quản Trị Viên Hệ Thống
              </p>
            )}
          </div>

          {!isLogin && (
            <>
              {/* Họ và tên */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Họ và Tên</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Cô Triệu Thúy Quỳnh / Nguyễn Văn A"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-cyan-500 outline-none"
                  />
                </div>
              </div>

              {/* Lựa chọn Phân quyền - ẨN ADMIN NẾU KHÔNG PHẢI thuyquynhthptnh@gmail.com */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Vai trò tài khoản</label>
                {isEmailAdmin ? (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-rose-400" />
                    Quản Trị Viên Độc Quyền (Admin)
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'student', label: 'Học Sinh', icon: GraduationCap },
                      { id: 'teacher', label: 'Giáo Viên', icon: BookOpen },
                    ].map((item) => {
                      const Icon = item.icon;
                      const isSelected = role === item.id;
                      return (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => {
                            setRole(item.id as UserRole);
                            sound.playClick();
                          }}
                          className={`p-2.5 rounded-xl text-xs font-bold flex flex-col items-center gap-1.5 border transition-all ${
                            isSelected
                              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500 shadow-md shadow-cyan-500/20'
                              : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Khối lớp nếu là học sinh */}
              {!isEmailAdmin && role === 'student' && (
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Khối lớp</label>
                  <div className="grid grid-cols-3 gap-2">
                    {([10, 11, 12] as GradeLevel[]).map((g) => (
                      <button
                        type="button"
                        key={g}
                        onClick={() => setGrade(g)}
                        className={`py-2 rounded-xl text-xs font-bold border ${
                          grade === g
                            ? 'bg-blue-600 text-white border-blue-500'
                            : 'bg-slate-900 text-slate-400 border-slate-800'
                        }`}
                      >
                        Lớp {g}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Trường học */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Trường THPT</label>
                <div className="relative">
                  <School className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    placeholder="THPT Chuyên / THPT Chu Văn An..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-cyan-500 outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {/* Mật khẩu */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Mật khẩu</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-cyan-500 outline-none"
              />
            </div>
          </div>

          {/* Nút Submit */}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-cyan-500/25 transition-all transform active:scale-98 mt-2"
          >
            {isLogin ? 'Đăng Nhập Ngay' : 'Hoàn Tất Đăng Ký'}
          </button>
        </form>

        {/* Chuyển đổi Đăng nhập / Đăng ký */}
        <div className="mt-5 text-center border-t border-slate-800/80 pt-4">
          <p className="text-xs text-slate-400">
            {isLogin ? 'Chưa có tài khoản học tập?' : 'Đã có tài khoản từ trước?'}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
                sound.playClick();
              }}
              className="ml-1.5 font-bold text-cyan-400 hover:underline"
            >
              {isLogin ? 'Đăng ký miễn phí' : 'Đăng nhập ngay'}
            </button>
          </p>
        </div>

      </div>
    </div>
  );
};
