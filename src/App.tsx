import React, { useState, useEffect } from 'react';
import { GradeLevel, UserProfile } from './types';
import { dbService } from './lib/supabase';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { AuthModal } from './components/auth/AuthModal';
import { GameHub } from './features/games/GameHub';
import { CurriculumView } from './features/curriculum/CurriculumView';
import { MaterialsManager } from './features/materials/MaterialsManager';
import { ClassManager } from './features/classes/ClassManager';
import { LeaderboardAndStats } from './features/analytics/LeaderboardAndStats';
import { QuestionBankEditor } from './features/teacher/QuestionBankEditor';

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => dbService.getCurrentUser());
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(11);
  const [activeTab, setActiveTab] = useState<string>('games');
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Đổi nhanh người dùng để test giao diện của 3 vai trò
  const handleSwitchUserQuick = (role: 'admin' | 'teacher' | 'student') => {
    const all = dbService.getAllUsers();
    const target = all.find(u => u.role === role) || all[0];
    if (target) {
      dbService.setCurrentUser(target);
      setCurrentUser(target);
    }
  };

  const handleLogout = () => {
    dbService.setCurrentUser(null);
    setCurrentUser(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070B14] text-slate-100 selection:bg-cyan-500 selection:text-white">
      
      {/* Header */}
      <Header
        currentUser={currentUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedGrade={selectedGrade}
        setSelectedGrade={setSelectedGrade}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onSwitchUserQuick={handleSwitchUserQuick}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {activeTab === 'games' && (
          <GameHub
            selectedGrade={selectedGrade}
            setSelectedGrade={setSelectedGrade}
            currentUser={currentUser}
            onViewLeaderboard={() => setActiveTab('leaderboard')}
          />
        )}

        {activeTab === 'curriculum' && (
          <CurriculumView
            selectedGrade={selectedGrade}
            setSelectedGrade={setSelectedGrade}
            onPlayLesson={(lesId) => {
              setActiveTab('games');
            }}
          />
        )}

        {activeTab === 'materials' && (
          <MaterialsManager
            selectedGrade={selectedGrade}
            setSelectedGrade={setSelectedGrade}
            currentUser={currentUser}
          />
        )}

        {activeTab === 'classes' && (
          <ClassManager
            selectedGrade={selectedGrade}
            currentUser={currentUser}
          />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardAndStats
            selectedGrade={selectedGrade}
            setSelectedGrade={setSelectedGrade}
            currentUser={currentUser}
          />
        )}

        {activeTab === 'teacher-hub' && (
          <QuestionBankEditor
            selectedGrade={selectedGrade}
            setSelectedGrade={setSelectedGrade}
            currentUser={currentUser}
          />
        )}

      </main>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(user) => setCurrentUser(user)}
      />

      {/* Footer */}
      <Footer />

    </div>
  );
};

export default App;
