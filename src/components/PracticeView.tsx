import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Volume2, XCircle } from 'lucide-react';
import { UNITS, WORDS } from '../data/curriculum';
import { QuizQuestion } from '../types/lexi';
import { buildQuestions, normalizeAnswer, speakGerman } from '../utils/spacedRepetition';

interface PracticeViewProps {
  unitId: string;
  onSelectUnit: (unitId: string) => void;
  onReviewWord: (wordId: string, correct: boolean) => void;
  onPracticeComplete: (unitId: string) => void;
  onGoToTest: (unitId: string) => void;
  onBackToDashboard: () => void;
}

const QUESTION_TYPE_LABELS: Record<QuizQuestion['type'], string> = {
  de2tr: 'Almanca → Türkçe',
  tr2de: 'Türkçe → Almanca',
  article: 'Artikel Seçimi',
  spelling: 'Yazma Egzersizi',
  listening: 'Dinleme Anlama',
};

const GERMAN_CHARS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];

export const PracticeView: React.FC<PracticeViewProps> = ({
  unitId,
  onSelectUnit,
  onReviewWord,
  onPracticeComplete,
  onGoToTest,
  onBackToDashboard,
}) => {
  const unit = useMemo(() => UNITS.find((u) => u.id === unitId) ?? UNITS[0], [unitId]);
  const [sessionSeed, setSessionSeed] = useState(0);

  const questions = useMemo(() => {
    const unitWords = WORDS.filter((w) => w.unitId === unit.id);
    return buildQuestions(unitWords, WORDS, Math.min(10, unitWords.length));
  }, [unit.id, sessionSeed]);

  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQ = questions[index];

  const resetSession = (nextUnitId?: string) => {
    if (nextUnitId) onSelectUnit(nextUnitId);
    setIndex(0);
    setSelectedOption(null);
    setTypedAnswer('');
    setSubmitted(false);
    setIsCorrect(false);
    setCorrectCount(0);
    setFinished(false);
    setSessionSeed((s) => s + 1);
  };

  const evaluateAnswer = (answerValue: string) => {
    if (!currentQ || submitted) return;
    const ok = currentQ.isInput
      ? normalizeAnswer(answerValue) === normalizeAnswer(currentQ.answer)
      : answerValue === currentQ.answer;

    setSelectedOption(answerValue);
    setSubmitted(true);
    setIsCorrect(ok);
    if (ok) setCorrectCount((c) => c + 1);
    onReviewWord(currentQ.wordId, ok);
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      onPracticeComplete(unit.id);
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setSelectedOption(null);
      setTypedAnswer('');
      setSubmitted(false);
      setIsCorrect(false);
    }
  };

  const progressPct =
    questions.length > 0
      ? Math.round(((finished ? questions.length : index + (submitted ? 1 : 0)) / questions.length) * 100)
      : 0;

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
          <h1 className="mt-1 text-xl sm:text-2xl font-bold text-[#0B2545]">
            {unit.title} · Antrenman
          </h1>
          <p className="text-xs text-[#5B6B82]">
            {unit.levelId.toUpperCase()} seviyesi · {questions.length} interaktif soru · Baraj %
            {unit.passPercent}
          </p>
        </div>

        <select
          aria-label="Antrenman ünitesi seçin"
          value={unit.id}
          onChange={(e) => resetSession(e.target.value)}
          className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#0B2545] min-h-[44px]"
        >
          {UNITS.map((u) => (
            <option key={u.id} value={u.id}>
              {u.levelId.toUpperCase()} · {u.title}
            </option>
          ))}
        </select>
      </div>

      {finished ? (
        <div className="rounded-2xl bg-white border border-[#E3E9F2] p-6 sm:p-8 text-center">
          <h2 className="text-xl font-bold text-[#0B2545]">Antrenman Tamamlandı</h2>
          <div className="font-mono-num mt-3 text-4xl font-extrabold text-[#0B2545]">
            {correctCount} <span className="text-xl font-medium text-[#64748B]">/ {questions.length}</span>
          </div>
          <p className="mt-2 text-sm text-[#475569]">
            Başarı oranı:{' '}
            <strong className="font-mono-num text-[#0B2545]">
              %{Math.round((correctCount / Math.max(1, questions.length)) * 100)}
            </strong>
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onGoToTest(unit.id)}
              className="rounded-xl bg-[#1D4E89] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0B2545] min-h-[48px]"
            >
              Ünite Testine Geç
            </button>
            <button
              type="button"
              onClick={() => resetSession()}
              className="rounded-xl border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-semibold text-[#0B2545] hover:bg-[#F1F5F9] min-h-[48px]"
            >
              Yeniden Antrenman
            </button>
            <button
              type="button"
              onClick={onBackToDashboard}
              className="rounded-xl px-4 py-3 text-sm font-medium text-[#5B6B82] hover:text-[#0B2545] min-h-[48px]"
            >
              Panele Dön
            </button>
          </div>
        </div>
      ) : currentQ ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#5B6B82]">
            <span className="font-mono-num font-semibold text-[#0B2545]">
              Soru {index + 1} / {questions.length}
            </span>
            <span>{QUESTION_TYPE_LABELS[currentQ.type]}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#E3E9F2]">
            <div
              className="h-full rounded-full bg-[#2A9D8F] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="rounded-2xl bg-white border border-[#E3E9F2] p-5 sm:p-7 space-y-5">
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-[#5B6B82]">{currentQ.sub}</div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#0B2545]">
                {currentQ.prompt}
              </div>
            </div>

            {(currentQ.type === 'listening' || currentQ.type === 'de2tr') && (
              <div>
                <button
                  type="button"
                  onClick={() => speakGerman(currentQ.word)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-[#FAFBFD] px-4 py-2.5 text-xs font-semibold text-[#0B2545] hover:bg-[#F1F5F9] min-h-[44px]"
                >
                  <Volume2 className="h-4 w-4 text-[#1D4E89]" />
                  <span>Telaffuzu Dinle</span>
                </button>
              </div>
            )}

            {currentQ.isInput ? (
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={typedAnswer}
                    disabled={submitted}
                    onChange={(e) => setTypedAnswer(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && typedAnswer.trim() && !submitted) {
                        evaluateAnswer(typedAnswer);
                      }
                    }}
                    placeholder="Almanca karşılığını yazın"
                    autoCapitalize="off"
                    autoComplete="off"
                    spellCheck={false}
                    className="flex-1 rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-base text-[#0B2545] focus:border-[#1D4E89] focus:outline-none min-h-[48px]"
                  />
                  {!submitted && (
                    <button
                      type="button"
                      disabled={!typedAnswer.trim()}
                      onClick={() => evaluateAnswer(typedAnswer)}
                      className="rounded-xl bg-[#1D4E89] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0B2545] disabled:opacity-40 min-h-[48px]"
                    >
                      Kontrol Et
                    </button>
                  )}
                </div>

                {!submitted && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-[#64748B] mr-1">Özel harfler:</span>
                    {GERMAN_CHARS.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setTypedAnswer((prev) => prev + ch)}
                        className="rounded-lg border border-[#E3E9F2] bg-[#F8FAFC] px-3 py-1.5 text-sm font-medium text-[#0B2545] hover:bg-[#E8EEF6] min-h-[40px] min-w-[40px]"
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQ.options.map((opt, optIdx) => {
                  const isThisCorrect = opt === currentQ.answer;
                  const isThisSelected = opt === selectedOption;
                  let btnClass =
                    'border-[#E3E9F2] bg-[#FAFBFD] text-[#0B2545] hover:border-[#1D4E89] hover:bg-white';
                  if (submitted) {
                    if (isThisCorrect) {
                      btnClass = 'border-[#2A9D8F] bg-[#ECFDF5] text-[#065F46] font-semibold';
                    } else if (isThisSelected && !isThisCorrect) {
                      btnClass = 'border-[#EF4444] bg-[#FEF2F2] text-[#991B1B]';
                    } else {
                      btnClass = 'border-[#E3E9F2] bg-[#F8FAFC] text-[#94A3B8]';
                    }
                  }

                  return (
                    <button
                      key={`${currentQ.id}-${optIdx}`}
                      type="button"
                      disabled={submitted}
                      onClick={() => evaluateAnswer(opt)}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-colors min-h-[52px] ${btnClass}`}
                    >
                      <span className="font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/20 text-xs font-semibold">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {submitted && (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-[#E3E9F2]">
                <div className="flex items-center gap-2 text-sm">
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2A9D8F]" />
                      <span className="font-semibold text-[#065F46]">
                        Doğru cevap! ({currentQ.word})
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 shrink-0 text-[#B91C1C]" />
                      <span className="font-semibold text-[#991B1B]">
                        Doğru cevap: {currentQ.answer}
                      </span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2545] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D4E89] min-h-[48px] whitespace-nowrap"
                >
                  <span>{index + 1 >= questions.length ? 'Sonucu Gör' : 'Devam Et'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};
