import { useState } from 'react';
import { BookOpen, ClipboardCheck, Layers, LayoutDashboard, Smartphone } from 'lucide-react';
import { AndroidApkView } from './components/AndroidApkView';
import { DashboardView } from './components/DashboardView';
import { FlashcardView } from './components/FlashcardView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PracticeView } from './components/PracticeView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { TestView } from './components/TestView';
import { useLexiStore } from './hooks/useLexiStore';

type TabView = 'dashboard' | 'learn' | 'practice' | 'test' | 'android';

export default function App() {
  const {
    state,
    stats,
    isLevelUnlocked,
    isLevelReadyForExam,
    recordWordReview,
    markUnitPracticed,
    recordTestResult,
    updateProfile,
    resetProgress,
  } = useLexiStore();

  const [activeTab, setActiveTab] = useState<TabView>('dashboard');
  const [learnMode, setLearnMode] = useState<'unit' | 'review'>('unit');
  const [activeUnitId, setActiveUnitId] = useState<string>('a1-u1');
  const [testMode, setTestMode] = useState<'unit' | 'level'>('unit');
  const [testTargetId, setTestTargetId] = useState<string>('a1-u1');

  const handleStartLearn = (unitId: string) => {
    setLearnMode('unit');
    setActiveUnitId(unitId);
    setActiveTab('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartReview = () => {
    setLearnMode('review');
    setActiveTab('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartPractice = (unitId: string) => {
    setActiveUnitId(unitId);
    setActiveTab('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartUnitTest = (unitId: string) => {
    setTestMode('unit');
    setTestTargetId(unitId);
    setActiveTab('test');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartLevelExam = (levelId: string) => {
    setTestMode('level');
    setTestTargetId(levelId);
    setActiveTab('test');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const desktopNavItems: { id: TabView; label: string }[] = [
    { id: 'dashboard', label: 'Panel' },
    { id: 'learn', label: 'Kelime Kartları' },
    { id: 'practice', label: 'Antrenman' },
    { id: 'test', label: 'Testler' },
    { id: 'android', label: 'Android APK' },
  ];

  const mobileNavItems: { id: TabView; label: string; Icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'Panel', Icon: LayoutDashboard },
    { id: 'learn', label: 'Kartlar', Icon: Layers },
    { id: 'practice', label: 'Antrenman', Icon: BookOpen },
    { id: 'test', label: 'Testler', Icon: ClipboardCheck },
    { id: 'android', label: 'Android', Icon: Smartphone },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-[#0F172A]">
      {/* Top Navigation Bar (Strict 3-Zone Contract on Desktop, Compact 52px on Mobile) */}
      <header className="sticky top-0 z-30 border-b border-[#E3E9F2] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-13 md:h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="font-display text-lg font-extrabold tracking-tight text-[#0B2545] whitespace-nowrap shrink-0 text-left"
          >
            ISN Lexi
          </button>

          {/* Zone 2: Single-line Nav Links (Desktop) */}
          <nav aria-label="Ana menü" className="hidden md:flex items-center gap-6">
            {desktopNavItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'border-[#1D4E89] text-[#0B2545] font-semibold'
                      : 'border-transparent text-[#5B6B82] hover:text-[#0B2545]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <PWAInstallButton variant="header" />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 pb-24 md:pb-10">
        {activeTab === 'dashboard' && (
          <DashboardView
            state={state}
            stats={stats}
            isLevelUnlocked={isLevelUnlocked}
            isLevelReadyForExam={isLevelReadyForExam}
            onStartLearn={handleStartLearn}
            onStartReview={handleStartReview}
            onStartPractice={handleStartPractice}
            onStartUnitTest={handleStartUnitTest}
            onStartLevelExam={handleStartLevelExam}
          />
        )}

        {activeTab === 'learn' && (
          <FlashcardView
            mode={learnMode}
            unitId={activeUnitId}
            dueWords={stats.dueWords}
            wordProgress={state.wordProgress}
            onSelectUnit={(id) => {
              setLearnMode('unit');
              setActiveUnitId(id);
            }}
            onReviewWord={recordWordReview}
            onGoToPractice={handleStartPractice}
            onBackToDashboard={() => setActiveTab('dashboard')}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeView
            unitId={activeUnitId}
            onSelectUnit={setActiveUnitId}
            onReviewWord={recordWordReview}
            onPracticeComplete={markUnitPracticed}
            onGoToTest={handleStartUnitTest}
            onBackToDashboard={() => setActiveTab('dashboard')}
          />
        )}

        {activeTab === 'test' && (
          <TestView
            testMode={testMode}
            targetId={testTargetId}
            isLevelUnlocked={isLevelUnlocked}
            isLevelReadyForExam={isLevelReadyForExam}
            recentResults={state.testResults}
            onSelectTest={(mode, id) => {
              setTestMode(mode);
              setTestTargetId(id);
            }}
            onSubmitTest={recordTestResult}
            onBackToDashboard={() => setActiveTab('dashboard')}
          />
        )}

        {activeTab === 'android' && (
          <AndroidApkView
            profile={state.profile}
            onUpdateProfile={updateProfile}
            onResetProgress={resetProgress}
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden md:block border-t border-[#E3E9F2] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 text-xs text-[#64748B]">
          <span>© {new Date().getFullYear()} ISN Bildungsakademie · ISN Lexi</span>
          <span>Almanca – Türkçe Kurumsal Kelime Öğrenme Platformu</span>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation (Thumb Zone, Compact <= 15% height cap) */}
      <nav
        aria-label="Mobil alt menü"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[#E3E9F2] bg-white/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-5 h-14">
          {mobileNavItems.map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (id === 'learn') setLearnMode('unit');
                  setActiveTab(id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
                  isActive ? 'text-[#1D4E89] font-semibold' : 'text-[#64748B]'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="text-[10px] leading-none tracking-tight whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
}
