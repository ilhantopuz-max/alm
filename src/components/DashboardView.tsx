import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, Lock, RotateCcw } from 'lucide-react';
import { LEVELS, UNITS, WORDS } from '../data/curriculum';
import { LexiStoreState } from '../types/lexi';

interface DashboardViewProps {
  state: LexiStoreState;
  stats: {
    learned: number;
    learning: number;
    review: number;
    dueCount: number;
    todayWords: number;
    testsCompleted: number;
    week: { key: string; label: string; words: number }[];
  };
  isLevelUnlocked: (levelId: string) => boolean;
  isLevelReadyForExam: (levelId: string) => boolean;
  onStartLearn: (unitId: string) => void;
  onStartReview: () => void;
  onStartPractice: (unitId: string) => void;
  onStartUnitTest: (unitId: string) => void;
  onStartLevelExam: (levelId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  stats,
  isLevelUnlocked,
  isLevelReadyForExam,
  onStartLearn,
  onStartReview,
  onStartPractice,
  onStartUnitTest,
  onStartLevelExam,
}) => {
  const [selectedLevelId, setSelectedLevelId] = useState<string>('a1');

  const activeLevel = useMemo(
    () => LEVELS.find((l) => l.id === selectedLevelId) ?? LEVELS[0],
    [selectedLevelId]
  );

  const levelUnits = useMemo(
    () => UNITS.filter((u) => u.levelId === activeLevel.id),
    [activeLevel.id]
  );

  const levelMetrics = useMemo(() => {
    return LEVELS.map((level) => {
      const units = UNITS.filter((u) => u.levelId === level.id);
      const unitIds = new Set(units.map((u) => u.id));
      const words = WORDS.filter((w) => unitIds.has(w.unitId));
      const learnedCount = words.filter(
        (w) => state.wordProgress[w.id]?.status === 'learned'
      ).length;
      const completedUnits = units.filter((u) => Boolean(state.unitProgress[u.id]?.completedAt)).length;
      const percent = words.length > 0 ? Math.round((learnedCount / words.length) * 100) : 0;
      const unlocked = isLevelUnlocked(level.id);
      const passed = state.passedLevels.includes(level.id);
      return {
        level,
        wordsTotal: words.length,
        wordsLearned: learnedCount,
        unitsTotal: units.length,
        unitsCompleted: completedUnits,
        percent,
        unlocked,
        passed,
      };
    });
  }, [isLevelUnlocked, state.passedLevels, state.unitProgress, state.wordProgress]);

  const activeLevelMetric =
    levelMetrics.find((m) => m.level.id === activeLevel.id) ?? levelMetrics[0];

  const ringRadius = 64;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - activeLevelMetric.percent / 100);
  const maxWeek = Math.max(1, ...stats.week.map((d) => d.words));
  const dailyGoalPercent = Math.min(
    100,
    Math.round((stats.todayWords / Math.max(1, state.profile.dailyGoal)) * 100)
  );
  const examReady = isLevelReadyForExam(activeLevel.id);

  const firstName = state.profile.name.trim().split(' ')[0] || 'Katılımcı';

  return (
    <div className="space-y-6">
      {/* Corporate Welcome & Primary Focal CTA */}
      <section className="rounded-2xl bg-white border border-[#E3E9F2] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#5B6B82]">
              {state.profile.institution} · Almanca – Türkçe Programı
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B2545] text-balance">
              Hoş geldiniz, {firstName}
            </h1>
            <p className="text-sm text-[#475569]">
              Günlük hedefiniz{' '}
              <span className="font-mono-num font-semibold text-[#0B2545]">
                {stats.todayWords} / {state.profile.dailyGoal}
              </span>{' '}
              kelime · Genel ilerleme düzenli olarak cihazınızda saklanır.
            </p>
            <div className="pt-1 max-w-md">
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8EEF6]">
                <div
                  className="h-full rounded-full bg-[#2A9D8F] transition-all duration-300"
                  style={{ width: `${dailyGoalPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {stats.dueCount > 0 ? (
              <button
                type="button"
                onClick={onStartReview}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2A9D8F] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#228276] min-h-[48px] whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Tekrarı Başlat ({stats.dueCount})</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onStartLearn(levelUnits[0]?.id ?? 'a1-u1')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4E89] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B2545] min-h-[48px] whitespace-nowrap"
              >
                <BookOpen className="h-4 w-4" />
                <span>Öğrenmeye Başla</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white border border-[#E3E9F2] p-4 sm:p-5">
          <div className="text-xs font-medium text-[#5B6B82]">Öğrenilen Kelime</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono-num text-2xl sm:text-3xl font-bold text-[#0B2545]">
              {stats.learned}
            </span>
            <span className="text-xs text-[#64748B]">/ {WORDS.length}</span>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E3E9F2] p-4 sm:p-5">
          <div className="text-xs font-medium text-[#5B6B82]">Tekrar Havuzu</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono-num text-2xl sm:text-3xl font-bold text-[#0B2545]">
              {stats.review}
            </span>
            <span className="text-xs text-[#64748B]">kelime</span>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E3E9F2] p-4 sm:p-5">
          <div className="text-xs font-medium text-[#5B6B82]">Bugünkü Çalışma</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono-num text-2xl sm:text-3xl font-bold text-[#0B2545]">
              {stats.todayWords}
            </span>
            <span className="text-xs text-[#64748B]">kelime</span>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E3E9F2] p-4 sm:p-5">
          <div className="text-xs font-medium text-[#5B6B82]">Tamamlanan Test</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono-num text-2xl sm:text-3xl font-bold text-[#0B2545]">
              {stats.testsCompleted}
            </span>
            <span className="text-xs text-[#64748B]">sınav</span>
          </div>
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
        <div className="space-y-6">
          {/* CEFR Level Selector */}
          <section className="rounded-2xl bg-white border border-[#E3E9F2] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E3E9F2]">
              <div>
                <h2 className="text-lg font-bold text-[#0B2545]">CEFR Seviyeleri</h2>
                <p className="text-xs text-[#5B6B82]">
                  Avrupa Ortak Dil Çerçevesi · A1–C2 Müfredatı
                </p>
              </div>
              <span className="font-mono-num text-xs font-medium text-[#5B6B82]">
                {state.passedLevels.length} / {LEVELS.length} tamamlandı
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 sm:grid-cols-6 gap-2">
              {levelMetrics.map(({ level, unlocked, passed, percent }) => {
                const isSelected = level.id === activeLevel.id;
                return (
                  <button
                    key={level.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => setSelectedLevelId(level.id)}
                    className={`flex flex-col items-start justify-between rounded-xl border p-3 text-left transition-colors min-h-[68px] ${
                      isSelected
                        ? 'border-[#1D4E89] bg-[#0B2545] text-white'
                        : unlocked
                        ? 'border-[#E3E9F2] bg-[#F8FAFC] text-[#0B2545] hover:border-[#1D4E89]'
                        : 'border-[#E3E9F2] bg-[#F8FAFC] text-[#94A3B8] opacity-70 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="font-display text-sm font-bold">{level.code}</span>
                      {!unlocked ? (
                        <Lock className="h-3.5 w-3.5 shrink-0" />
                      ) : passed ? (
                        <CheckCircle2
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isSelected ? 'text-[#2A9D8F]' : 'text-[#2A9D8F]'
                          }`}
                        />
                      ) : null}
                    </div>
                    <span
                      className={`font-mono-num text-xs mt-1 ${
                        isSelected ? 'text-[#CBD5E1]' : 'text-[#64748B]'
                      }`}
                    >
                      %{percent}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-[#E3E9F2] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="text-sm text-[#334155]">
                <strong className="text-[#0B2545]">
                  {activeLevel.code} · {activeLevel.name}:
                </strong>{' '}
                {activeLevel.description}
              </div>
              <span className="font-mono-num text-xs text-[#5B6B82] whitespace-nowrap shrink-0">
                {activeLevelMetric.wordsLearned} / {activeLevelMetric.wordsTotal} kelime
              </span>
            </div>
          </section>

          {/* Units for Active Level */}
          <section className="rounded-2xl bg-white border border-[#E3E9F2] p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#E3E9F2]">
              <div>
                <h2 className="text-lg font-bold text-[#0B2545]">{activeLevel.code} Üniteleri</h2>
                <p className="text-xs text-[#5B6B82]">
                  {activeLevelMetric.unitsCompleted} / {activeLevelMetric.unitsTotal} ünite
                  tamamlandı
                </p>
              </div>

              {examReady && (
                <button
                  type="button"
                  onClick={() => onStartLevelExam(activeLevel.id)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2A9D8F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#228276] min-h-[44px] whitespace-nowrap"
                >
                  <ClipboardCheck className="h-4 w-4" />
                  <span>{activeLevel.code} Seviye Bitirme Sınavı</span>
                </button>
              )}
            </div>

            {levelUnits.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#5B6B82]">
                Bu seviye için müfredat üniteleri yakında eklenecektir. A1–B1 ünitelerinden
                çalışmaya devam edebilirsiniz.
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {levelUnits.map((unit) => {
                  const unitWords = WORDS.filter((w) => w.unitId === unit.id);
                  const learned = unitWords.filter(
                    (w) => state.wordProgress[w.id]?.status === 'learned'
                  ).length;
                  const unitProg = state.unitProgress[unit.id];
                  const isCompleted = Boolean(unitProg?.completedAt);
                  const pct =
                    unitWords.length > 0 ? Math.round((learned / unitWords.length) * 100) : 0;

                  return (
                    <div
                      key={unit.id}
                      className="flex flex-col justify-between rounded-xl border border-[#E3E9F2] bg-[#FAFBFD] p-4 sm:p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#5B6B82]">
                          <span>{unit.subtitle}</span>
                          <span className="font-mono-num">
                            {isCompleted ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-[#2A9D8F]">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Tamamlandı
                              </span>
                            ) : (
                              `${unitWords.length} kelime`
                            )}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-base font-bold text-[#0B2545]">{unit.title}</h3>
                        <p className="mt-1 text-xs text-[#64748B] font-mono-num">
                          {learned} / {unitWords.length} kelime öğrenildi · Baraj %{unit.passPercent}
                        </p>
                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E3E9F2]">
                          <div
                            className="h-full rounded-full bg-[#1D4E89] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#E3E9F2] grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => onStartLearn(unit.id)}
                          className="rounded-lg bg-[#1D4E89] px-2.5 py-2 text-xs font-semibold text-white hover:bg-[#0B2545] transition-colors min-h-[44px] whitespace-nowrap"
                        >
                          Kartlar
                        </button>
                        <button
                          type="button"
                          onClick={() => onStartPractice(unit.id)}
                          className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs font-semibold text-[#0B2545] hover:bg-[#F1F5F9] transition-colors min-h-[44px] whitespace-nowrap"
                        >
                          Antrenman
                        </button>
                        <button
                          type="button"
                          onClick={() => onStartUnitTest(unit.id)}
                          className="rounded-lg border border-[#E3E9F2] bg-white px-2.5 py-2 text-xs font-medium text-[#475569] hover:text-[#0B2545] hover:border-[#CBD5E1] transition-colors min-h-[44px] whitespace-nowrap"
                        >
                          Test
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Sidebar: Progress Ring, Weekly Bars, SR Summary, Recent Tests */}
        <aside className="space-y-4">
          <section className="rounded-2xl bg-white border border-[#E3E9F2] p-5 text-center">
            <h3 className="text-sm font-bold text-[#0B2545]">
              {activeLevel.code} Seviye Hakimiyeti
            </h3>
            <div className="relative mx-auto mt-4 h-40 w-40">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 160 160">
                <circle
                  cx="80"
                  cy="80"
                  r={ringRadius}
                  fill="none"
                  stroke="#E8EEF6"
                  strokeWidth="12"
                />
                <circle
                  cx="80"
                  cy="80"
                  r={ringRadius}
                  fill="none"
                  stroke="#2A9D8F"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono-num text-3xl font-bold text-[#0B2545]">
                  %{activeLevelMetric.percent}
                </span>
                <span className="font-mono-num text-xs text-[#5B6B82]">
                  {activeLevelMetric.wordsLearned} / {activeLevelMetric.wordsTotal} kelime
                </span>
              </div>
            </div>
            <p className="mt-3 text-xs text-[#64748B] leading-relaxed">
              Kelimeler aralıklı tekrar oturumlarında 3 kez doğru bilindiğinde öğrenilmiş sayılır.
            </p>
          </section>

          <section className="rounded-2xl bg-white border border-[#E3E9F2] p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0B2545]">Haftalık Çalışma</h3>
              <span className="font-mono-num text-xs text-[#5B6B82]">
                {stats.todayWords} bugün
              </span>
            </div>
            <div className="mt-4 grid grid-cols-7 gap-2 items-end h-28 pt-2">
              {stats.week.map((day) => {
                const heightPx =
                  day.words > 0 ? Math.max(10, Math.round((day.words / maxWeek) * 76)) : 6;
                return (
                  <div key={day.key} className="flex flex-col items-center gap-1.5">
                    <span className="font-mono-num text-[10px] text-[#64748B]">
                      {day.words > 0 ? day.words : ''}
                    </span>
                    <div
                      className={`w-full max-w-[22px] rounded-t-md transition-all ${
                        day.words > 0 ? 'bg-[#1D4E89]' : 'bg-[#E8EEF6]'
                      }`}
                      style={{ height: `${heightPx}px` }}
                    />
                    <span className="text-[11px] font-medium text-[#5B6B82]">{day.label}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-white border border-[#E3E9F2] p-5">
            <h3 className="text-sm font-bold text-[#0B2545]">Aralıklı Tekrar Durumu</h3>
            <div className="mt-3 divide-y divide-[#EEF2F7] text-sm">
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#475569]">Öğrenildi</span>
                <span className="font-mono-num font-semibold text-[#2A9D8F]">{stats.learned}</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#475569]">Öğreniliyor</span>
                <span className="font-mono-num font-semibold text-[#1D4E89]">{stats.learning}</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#475569]">Tekrar Bekleyen</span>
                <span className="font-mono-num font-semibold text-[#B91C1C]">{stats.review}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={stats.dueCount === 0}
              onClick={onStartReview}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B2545] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4E89] disabled:opacity-40 disabled:cursor-not-allowed min-h-[44px]"
            >
              <span>Tekrar Oturumu ({stats.dueCount})</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
};
