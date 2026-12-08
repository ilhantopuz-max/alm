import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck, Volume2, XCircle } from 'lucide-react';
import { LEVELS, UNITS, WORDS } from '../data/curriculum';
import { TestResultRecord } from '../types/lexi';
import { buildQuestions, normalizeAnswer, speakGerman } from '../utils/spacedRepetition';

interface TestViewProps {
  testMode: 'unit' | 'level';
  targetId: string;
  isLevelUnlocked: (levelId: string) => boolean;
  isLevelReadyForExam: (levelId: string) => boolean;
  recentResults: TestResultRecord[];
  onSelectTest: (mode: 'unit' | 'level', targetId: string) => void;
  onSubmitTest: (payload: {
    type: 'unit' | 'level';
    targetId: string;
    targetTitle: string;
    score: number;
    total: number;
    percent: number;
    passed: boolean;
  }) => void;
  onBackToDashboard: () => void;
}

const GERMAN_CHARS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];

export const TestView: React.FC<TestViewProps> = ({
  testMode,
  targetId,
  isLevelUnlocked,
  isLevelReadyForExam,
  recentResults,
  onSelectTest,
  onSubmitTest,
  onBackToDashboard,
}) => {
  const [seed, setSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submittedResult, setSubmittedResult] = useState<{
    score: number;
    total: number;
    percent: number;
    passed: boolean;
    details: { prompt: string; given: string; answer: string; correct: boolean }[];
  } | null>(null);

  const unit = useMemo(
    () => (testMode === 'unit' ? UNITS.find((u) => u.id === targetId) ?? UNITS[0] : null),
    [targetId, testMode]
  );

  const level = useMemo(
    () => (testMode === 'level' ? LEVELS.find((l) => l.id === targetId) ?? LEVELS[0] : null),
    [targetId, testMode]
  );

  const passPercent = unit ? unit.passPercent : level?.passPercent ?? 75;
  const testTitle = unit
    ? `${unit.title} · Ünite Testi`
    : `${level?.code ?? 'A1'} · Seviye Bitirme Sınavı`;

  const questions = useMemo(() => {
    if (testMode === 'unit' && unit) {
      const pool = WORDS.filter((w) => w.unitId === unit.id);
      return buildQuestions(pool, WORDS, Math.min(10, pool.length), [
        'de2tr',
        'tr2de',
        'spelling',
        'article',
        'listening',
      ]);
    }
    if (testMode === 'level' && level) {
      const unitIds = new Set(UNITS.filter((u) => u.levelId === level.id).map((u) => u.id));
      const pool = WORDS.filter((w) => unitIds.has(w.unitId));
      return buildQuestions(pool, WORDS, Math.min(12, pool.length), [
        'de2tr',
        'tr2de',
        'spelling',
        'article',
        'listening',
      ]);
    }
    return [];
  }, [level, seed, testMode, unit]);

  const restartTest = (nextMode?: 'unit' | 'level', nextTarget?: string) => {
    if (nextMode && nextTarget) {
      onSelectTest(nextMode, nextTarget);
    }
    setIndex(0);
    setAnswers({});
    setSubmittedResult(null);
    setSeed((s) => s + 1);
  };

  const handleFinish = () => {
    let score = 0;
    const details = questions.map((q) => {
      const given = (answers[q.id] ?? '').trim();
      const correct = q.isInput
        ? normalizeAnswer(given) === normalizeAnswer(q.answer)
        : given === q.answer;
      if (correct) score++;
      return {
        prompt: q.prompt,
        given,
        answer: q.answer,
        correct,
      };
    });

    const total = questions.length;
    const percent = total > 0 ? Math.round((score / total) * 100) : 0;
    const passed = percent >= passPercent;

    onSubmitTest({
      type: testMode,
      targetId: unit ? unit.id : level?.id ?? 'a1',
      targetTitle: testTitle,
      score,
      total,
      percent,
      passed,
    });

    setSubmittedResult({ score, total, percent, passed, details });
  };

  const currentQ = questions[index];
  const answeredCount = questions.filter((q) => (answers[q.id] ?? '').trim().length > 0).length;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4E89] hover:text-[#0B2545] min-h-[36px]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Panele dön</span>
          </button>
          <h1 className="mt-1 text-xl sm:text-2xl font-bold text-[#0B2545]">{testTitle}</h1>
          <p className="text-xs text-[#5B6B82]">
            {questions.length} soru · Başarı barajı %{passPercent}
          </p>
        </div>

        <select
          aria-label="Sınav seçin"
          value={`${testMode}:${targetId}`}
          onChange={(e) => {
            const [m, id] = e.target.value.split(':') as ['unit' | 'level', string];
            restartTest(m, id);
          }}
          className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#0B2545] min-h-[44px]"
        >
          {UNITS.filter((u) => isLevelUnlocked(u.levelId)).map((u) => (
            <option key={`unit:${u.id}`} value={`unit:${u.id}`}>
              {u.levelId.toUpperCase()} Ünite · {u.title}
            </option>
          ))}
          {LEVELS.filter((l) => isLevelReadyForExam(l.id)).map((l) => (
            <option key={`level:${l.id}`} value={`level:${l.id}`}>
              {l.code} Seviye Bitirme Sınavı
            </option>
          ))}
        </select>
      </div>

      {submittedResult ? (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white border border-[#E3E9F2] p-6 sm:p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF3F9] text-[#1D4E89]">
              <ClipboardCheck className="h-6 w-6" />
            </div>
            <h2 className="mt-3 text-xl font-bold text-[#0B2545]">
              {submittedResult.passed
                ? 'Tebrikler, testi başarıyla geçtiniz.'
                : 'Başarı barajına henüz ulaşılamadı.'}
            </h2>
            <div className="font-mono-num mt-3 text-4xl font-extrabold text-[#0B2545]">
              {submittedResult.score}{' '}
              <span className="text-xl font-medium text-[#64748B]">/ {submittedResult.total}</span>
            </div>
            <p className="mt-2 text-sm text-[#475569]">
              Başarı oranınız:{' '}
              <strong
                className={`font-mono-num ${
                  submittedResult.passed ? 'text-[#2A9D8F]' : 'text-[#B91C1C]'
                }`}
              >
                %{submittedResult.percent}
              </strong>{' '}
              · Baraj %{passPercent}
            </p>
            {testMode === 'level' && submittedResult.passed && (
              <p className="mt-2 text-sm font-medium text-[#2A9D8F]">
                Bir sonraki CEFR seviyesinin kilidi açıldı.
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => restartTest()}
                className="rounded-xl bg-[#1D4E89] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0B2545] min-h-[48px]"
              >
                Testi Yeniden Çöz
              </button>
              <button
                type="button"
                onClick={onBackToDashboard}
                className="rounded-xl border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-semibold text-[#0B2545] hover:bg-[#F1F5F9] min-h-[48px]"
              >
                Panele Dön
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E3E9F2] p-5 sm:p-6">
            <h3 className="text-base font-bold text-[#0B2545] mb-3">Cevap Anahtarı ve Analiz</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E3E9F2] text-xs text-[#5B6B82]">
                    <th className="py-2.5 pr-3 font-medium">Soru</th>
                    <th className="py-2.5 pr-3 font-medium">Cevabınız</th>
                    <th className="py-2.5 pr-3 font-medium">Doğru Cevap</th>
                    <th className="py-2.5 font-medium">Durum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F7]">
                  {submittedResult.details.map((d, i) => (
                    <tr key={i}>
                      <td className="py-3 pr-3 font-medium text-[#0B2545]">{d.prompt}</td>
                      <td className="py-3 pr-3 text-[#475569]">{d.given || '—'}</td>
                      <td className="py-3 pr-3 font-medium text-[#0B2545]">{d.answer}</td>
                      <td className="py-3">
                        {d.correct ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2A9D8F]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Doğru
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C]">
                            <XCircle className="h-3.5 w-3.5" />
                            Yanlış
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : currentQ ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#5B6B82]">
            <span className="font-mono-num font-semibold text-[#0B2545]">
              Soru {index + 1} / {questions.length}
            </span>
            <span className="font-mono-num">
              {answeredCount} / {questions.length} cevaplandı
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#E3E9F2]">
            <div
              className="h-full rounded-full bg-[#1D4E89] transition-all duration-300"
              style={{
                width: `${Math.round(((index + 1) / Math.max(1, questions.length)) * 100)}%`,
              }}
            />
          </div>

          <div className="rounded-2xl bg-white border border-[#E3E9F2] p-5 sm:p-7 space-y-5">
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-[#5B6B82]">{currentQ.sub}</div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#0B2545]">
                {currentQ.prompt}
              </div>
            </div>

            {currentQ.type === 'listening' && (
              <button
                type="button"
                onClick={() => speakGerman(currentQ.word)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-[#FAFBFD] px-4 py-2.5 text-xs font-semibold text-[#0B2545] hover:bg-[#F1F5F9] min-h-[44px]"
              >
                <Volume2 className="h-4 w-4 text-[#1D4E89]" />
                <span>Telaffuzu Dinle</span>
              </button>
            )}

            {currentQ.isInput ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={answers[currentQ.id] ?? ''}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
                  }
                  placeholder="Almanca karşılığını yazın"
                  autoCapitalize="off"
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-base text-[#0B2545] focus:border-[#1D4E89] focus:outline-none min-h-[48px]"
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-[#64748B] mr-1">Özel harfler:</span>
                  {GERMAN_CHARS.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [currentQ.id]: (prev[currentQ.id] ?? '') + ch,
                        }))
                      }
                      className="rounded-lg border border-[#E3E9F2] bg-[#F8FAFC] px-3 py-1.5 text-sm font-medium text-[#0B2545] hover:bg-[#E8EEF6] min-h-[40px] min-w-[40px]"
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQ.options.map((opt, optIdx) => {
                  const selected = answers[currentQ.id] === opt;
                  return (
                    <button
                      key={`${currentQ.id}-${optIdx}`}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [currentQ.id]: opt }))
                      }
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-colors min-h-[52px] ${
                        selected
                          ? 'border-[#1D4E89] bg-[#EEF3F9] text-[#0B2545] font-semibold'
                          : 'border-[#E3E9F2] bg-[#FAFBFD] text-[#0B2545] hover:border-[#1D4E89]'
                      }`}
                    >
                      <span
                        className={`font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${
                          selected
                            ? 'bg-[#1D4E89] text-white'
                            : 'border border-[#CBD5E1] text-[#5B6B82]'
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#E3E9F2]">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-medium text-[#0B2545] hover:bg-[#F1F5F9] disabled:opacity-40 min-h-[44px]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Önceki</span>
              </button>

              {index + 1 >= questions.length ? (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2A9D8F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#228276] min-h-[48px]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Testi Bitir</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4E89] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B2545] min-h-[44px]"
                >
                  <span>Sonraki</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {recentResults.length > 0 && (
            <section className="rounded-2xl bg-white border border-[#E3E9F2] p-5">
              <h3 className="text-sm font-bold text-[#0B2545] mb-3">Son Sınav Kayıtları</h3>
              <div className="divide-y divide-[#EEF2F7] text-xs">
                {recentResults.slice(0, 5).map((r) => (
                  <div key={r.id} className="flex items-center justify-between py-2.5 gap-3">
                    <span className="font-medium text-[#0B2545] truncate">{r.targetTitle}</span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono-num text-[#5B6B82]">
                        {r.score}/{r.total} (%{r.percent})
                      </span>
                      <span className={`font-semibold ${r.passed ? 'text-[#2A9D8F]' : 'text-[#B91C1C]'}`}>
                        {r.passed ? 'Başarılı' : 'Baraj Altı'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : null}
    </div>
  );
};
