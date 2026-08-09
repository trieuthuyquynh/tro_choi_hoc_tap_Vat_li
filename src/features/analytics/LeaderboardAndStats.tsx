import React from 'react';
import { GradeLevel, GameSession, UserProfile, LeaderboardEntry } from '../../types';
import { dbService } from '../../lib/supabase';
import { Trophy, Medal, Award, Flame, Zap, Target, Star, History, CheckCircle } from 'lucide-react';

interface LeaderboardAndStatsProps {
  selectedGrade: GradeLevel;
  setSelectedGrade: (grade: GradeLevel) => void;
  currentUser: UserProfile | null;
}

export const LeaderboardAndStats: React.FC<LeaderboardAndStatsProps> = ({
  selectedGrade,
  setSelectedGrade,
  currentUser
}) => {
  const sessions: GameSession[] = dbService.getGameSessions();

  // Bảng xếp hạng mẫu chất lượng cao kết hợp dữ liệu thực tế
  const topStudents: LeaderboardEntry[] = [
    {
      rank: 1,
      student_id: 'usr-top1',
      student_name: 'Nguyễn Hoàng Nam',
      school: 'THPT Chuyên Hà Nội - Amsterdam',
      grade: selectedGrade,
      total_games_played: 24,
      total_score: 960,
      avg_accuracy: 98,
      badges: ['Quán Quân Vật Lí', 'Siêu Xạ Thủ KaTeX', 'Streak 15x']
    },
    {
      rank: 2,
      student_id: 'usr-top2',
      student_name: 'Lê Thị Thu Thảo',
      school: 'THPT Chu Văn An',
      grade: selectedGrade,
      total_games_played: 21,
      total_score: 875,
      avg_accuracy: 95,
      badges: ['Bậc Thầy Đúng Sai', 'Nhà Vật Lí Trẻ']
    },
    {
      rank: 3,
      student_id: 'usr-top3',
      student_name: 'Trần Quang Dũng',
      school: 'THPT Chuyên Lê Hồng Phong',
      grade: selectedGrade,
      total_games_played: 18,
      total_score: 790,
      avg_accuracy: 92,
      badges: ['Kỷ Lục Ghép Cặp', 'Tốc Độ Ánh Sáng']
    },
    {
      rank: 4,
      student_id: 'usr-top4',
      student_name: 'Phạm Minh Đức',
      school: 'THPT Chuyên Quốc Học Huế',
      grade: selectedGrade,
      total_games_played: 15,
      total_score: 650,
      avg_accuracy: 89,
      badges: ['Chiến Binh Sóng Cơ']
    },
    {
      rank: 5,
      student_id: 'usr-top5',
      student_name: 'Vũ Hải Yến',
      school: 'THPT Chuyên Lam Sơn',
      grade: selectedGrade,
      total_games_played: 14,
      total_score: 580,
      avg_accuracy: 88,
      badges: ['Chuyên Gia Động Lực Học']
    }
  ];

  return (
    <div className="space-y-10">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0F172A] border border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold font-display uppercase tracking-wider mb-1">
            <Trophy className="w-4 h-4" /> Bảng Vinh Danh Toàn Quốc
          </div>
          <h2 className="text-2xl font-black text-white font-display">
            Top Thủ Khoa Đấu Trường Vật Lí Khối {selectedGrade}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Vinh danh những học sinh có điểm số cao nhất và chuỗi trả lời đúng xuất sắc
          </p>
        </div>

        {/* Nút Chọn Khối */}
        <div className="flex items-center p-1.5 rounded-2xl bg-slate-900 border border-slate-800 shrink-0">
          {([10, 11, 12] as GradeLevel[]).map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGrade(g)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedGrade === g
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md shadow-amber-500/25'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Khối {g}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 Bục Vinh Quang (Podium) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
        
        {/* Hạng 2 */}
        <div className="order-2 md:order-1 p-6 rounded-3xl bg-[#0F172A] border border-slate-700/80 text-center space-y-3 relative shadow-xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-800 border-2 border-slate-400 flex items-center justify-center text-slate-300 font-black text-xl shadow-lg">
            🥈 #2
          </div>
          <h3 className="text-base font-bold text-white">{topStudents[1]?.student_name}</h3>
          <p className="text-xs text-slate-400">{topStudents[1]?.school}</p>
          <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-amber-300 font-mono font-black text-lg">
            {topStudents[1]?.total_score} pts
          </div>
        </div>

        {/* Hạng 1 - Quán Quân */}
        <div className="order-1 md:order-2 p-8 rounded-3xl bg-gradient-to-b from-[#1E293B] to-[#0F172A] border-2 border-amber-500/60 text-center space-y-4 relative shadow-2xl shadow-amber-500/15 transform md:-translate-y-4">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-[11px] shadow-lg">
            👑 QUÁN QUÂN VẬT LÍ
          </div>

          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-amber-400 to-orange-500 flex items-center justify-center text-slate-950 font-black text-2xl shadow-xl shadow-amber-500/30">
            🥇 #1
          </div>
          <h3 className="text-lg font-black text-white">{topStudents[0]?.student_name}</h3>
          <p className="text-xs text-amber-200/80 font-medium">{topStudents[0]?.school}</p>
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-amber-500/40 text-amber-400 font-mono font-black text-2xl shadow-inner">
            {topStudents[0]?.total_score} pts
          </div>
        </div>

        {/* Hạng 3 */}
        <div className="order-3 md:order-3 p-6 rounded-3xl bg-[#0F172A] border border-slate-700/80 text-center space-y-3 relative shadow-xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-800 border-2 border-amber-700 flex items-center justify-center text-amber-600 font-black text-xl shadow-lg">
            🥉 #3
          </div>
          <h3 className="text-base font-bold text-white">{topStudents[2]?.student_name}</h3>
          <p className="text-xs text-slate-400">{topStudents[2]?.school}</p>
          <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-amber-300 font-mono font-black text-lg">
            {topStudents[2]?.total_score} pts
          </div>
        </div>

      </div>

      {/* Bảng Xếp Hạng Chi Tiết Dạng Danh Sách */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-slate-800 shadow-xl space-y-4">
        <h3 className="text-lg font-bold text-white font-display">Bảng Điểm Xếp Hạng Top Cao Thủ</h3>
        
        <div className="divide-y divide-slate-800/80">
          {topStudents.map((st) => (
            <div
              key={st.student_id}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-900/40 px-3 rounded-2xl transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center font-black text-xs text-cyan-400 font-display">
                  #{st.rank}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-100">{st.student_name}</h4>
                  <p className="text-xs text-slate-400">{st.school}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 self-end sm:self-center">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {st.badges.map((b, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-300 border border-blue-500/20 text-[10px] font-bold">
                      {b}
                    </span>
                  ))}
                </div>

                <div className="text-right">
                  <p className="text-sm font-black text-amber-400 font-mono">+{st.total_score} pts</p>
                  <p className="text-[10px] text-emerald-400 font-bold">Độ chính xác: {st.avg_accuracy}%</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lịch Sử Các Phiên Chơi Của Người Dùng Hiện Tại */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white font-display flex items-center gap-2">
            <History className="w-5 h-5 text-cyan-400" />
            Lịch Sử Luyện Tập Trò Chơi Gần Đây
          </h3>
          <span className="text-xs text-slate-400">
            Tổng số: {sessions.length} phiên chơi
          </span>
        </div>

        {sessions.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs rounded-2xl bg-slate-900 border border-slate-800">
            Bạn chưa tham gia phiên chơi game nào. Hãy vào Đấu Trường Trò Chơi để bắt đầu ghi điểm!
          </div>
        ) : (
          <div className="space-y-2.5">
            {sessions.slice(0, 5).map((s) => (
              <div
                key={s.id}
                className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-100">{s.game_title}</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Học sinh: <strong className="text-slate-200">{s.student_name}</strong> • Khối {s.grade}
                  </p>
                </div>

                <div className="text-right">
                  <span className="px-3 py-1 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs font-black font-mono">
                    +{s.score} pts
                  </span>
                  <p className="text-[10px] text-emerald-400 font-bold mt-1">Độ đúng: {s.accuracy}%</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
