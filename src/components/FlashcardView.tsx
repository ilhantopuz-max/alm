import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, RotateCw, Volume2, X } from 'lucide-react';
import { ARTICLE_META, LEVELS, UNITS, WORDS } from '../data/curriculum';
import { Word, WordProgress } from '../types/lexi';
import { speakGerman } from '../utils/spacedRepetition';

interface FlashcardViewProps {
  mode: 'unit' | 'review';
  unitId: string;
  dueWords: Word[];
  wordProgress: Record<string, WordProgress>;
  onSelectUnit: (unitId: string) => void;
  onReviewWord: (wordId: string, correct: boolean) => void;
  onGoToPractice: (unitId: string) => void;
  onBackToDashboard: () => void;
}

export const FlashcardView: React.FC<FlashcardViewProps> = ({
  mode,
  unitId,
  dueWords,
  wordProgress,
  onSelectUnit,
  onReviewWord,
  onGoToPractice,
  onBackToDashboard,
}) => {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionStats, setSessionStats] = useState({ correct: 0, wrong: 0 });
  const [finished, setFinished] = useState(false);

  const unit = useMemo(() => UNITS.find((u) => u.id === unitId) ?? UNITS[0], [unitId]);
  const level = useMemo(
    () => LEVELS.find((l) => l.id === unit.levelId) ?? LEVELS[0],
    [unit.levelId]
  );

  const deck = useMemo(() => {
    if (mode === 'review') {
      return dueWords.slice(0, 20);
    }
    return WORDS.filter((w) => w.unitId === unit.id);
  }, [dueWords, mode, unit.id]);

  const currentCard = deck[index];

  const handleUnitChange = (nextId: string) => {
    setIndex(0);
    setFlipped(false);
    setSessionStats({ correct: 0, wrong: 0 });
    setFinished(false);
    onSelectUnit(nextId);
  };

  const handleRate = (known: boolean) => {
    if (!currentCard) return;
    onReviewWord(currentCard.id, known);
    setSessionStats((prev) => ({
      correct: prev.correct + (known ? 1 : 0),
      wrong: prev.wrong + (known ? 0 : 1),
    }));

    if (index + 1 >= deck.length) {
      setFinished(true);
    } else {
      setFlipped(false);
      setIndex((i) => i + 1);
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setFlipped(false);
    setSessionStats({ correct: 0, wrong: 0 });
    setFinished(false);
  };

  const progressPercent =
    deck.length > 0 ? Math.round(((finished ? deck.length : index) / deck.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Header row */}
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
            {mode === 'review' ? 'Akıllı Tekrar Oturumu' : unit.title}
          </h1>
          <p className="text-xs text-[#5B6B82]">
            {mode === 'review'
              ? `${deck.length} kelime tekrar bekliyor`
              : `${level.code} Seviyesi · ${unit.subtitle} · ${deck.length} kelime`}
          </p>
        </div>

        {mode === 'unit' && (
          <div className="flex items-center gap-2">
            <select
              aria-label="Ünite seçin"
              value={unit.id}
              onChange={(e) => handleUnitChange(e.target.value)}
              className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#0B2545] min-h-[44px]"
            >
              {UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.levelId.toUpperCase()} · {u.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onGoToPractice(unit.id)}
              className="rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B2545] hover:bg-[#F1F5F9] min-h-[44px] whitespace-nowrap"
            >
              Antrenman
            </button>
          </div>
        )}
      </div>

      {/* Empty state if review has 0 words */}
      {deck.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E3E9F2] p-8 text-center">
          <h2 className="text-lg font-bold text-[#0B2545]">Tekrar bekleyen kelime yok</h2>
          <p className="mt-1.5 text-sm text-[#5B6B82]">
            Harika! Zamanı gelmiş tüm tekrarları tamamladınız. Ünitelerden yeni kelimeler
            çalışabilirsiniz.
          </p>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="mt-5 rounded-xl bg-[#1D4E89] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0B2545] min-h-[44px]"
          >
            Ünitelere Dön
          </button>
        </div>
      ) : finished ? (
        <div className="rounded-2xl bg-white border border-[#E3E9F2] p-6 sm:p-8 text-center">
          <h2 className="text-xl font-bold text-[#0B2545]">Oturum Tamamlandı</h2>
          <p className="mt-1 text-sm text-[#5B6B82]">
            Bu oturumda{' '}
            <strong className="font-mono-num text-[#0B2545]">
              {sessionStats.correct + sessionStats.wrong}
            </strong>{' '}
            kelime çalıştınız.
          </p>

          <div className="mx-auto mt-5 grid max-w-sm grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#E3E9F2] bg-[#FAFBFD] p-4">
              <div className="text-xs text-[#5B6B82]">Biliyorum</div>
              <div className="font-mono-num mt-1 text-2xl font-bold text-[#2A9D8F]">
                {sessionStats.correct}
              </div>
            </div>
            <div className="rounded-xl border border-[#E3E9F2] bg-[#FAFBFD] p-4">
              <div className="text-xs text-[#5B6B82]">Tekrar Edilecek</div>
              <div className="font-mono-num mt-1 text-2xl font-bold text-[#B91C1C]">
                {sessionStats.wrong}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {mode === 'unit' && (
              <button
                type="button"
                onClick={() => onGoToPractice(unit.id)}
                className="rounded-xl bg-[#1D4E89] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0B2545] min-h-[48px]"
              >
                Antrenmana Geç
              </button>
            )}
            <button
              type="button"
              onClick={handleRestart}
              className="rounded-xl border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-semibold text-[#0B2545] hover:bg-[#F1F5F9] min-h-[48px]"
            >
              Kartları Yeniden Çalış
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
      ) : (
        <div className="space-y-4">
          {/* Progress header */}
          <div className="flex items-center justify-between text-xs text-[#5B6B82]">
            <span className="font-mono-num font-semibold text-[#0B2545]">
              {index + 1} / {deck.length}
            </span>
            <span>Kartı çevirmek için üzerine dokunun</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#E3E9F2]">
            <div
              className="h-full rounded-full bg-[#1D4E89] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* 3D Flip Card */}
          <div className="perspective-1200">
            <div
              role="button"
              tabIndex={0}
              aria-label="Kelime kartını çevir"
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className={`preserve-3d relative min-h-[300px] sm:min-h-[330px] w-full cursor-pointer select-none ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front face */}
              <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#E3E9F2] bg-white p-6 sm:p-8 shadow-xs">
                <div className="flex items-center justify-between text-xs text-[#5B6B82]">
                  <span>
                    {currentCard.wordType.toUpperCase()} ·{' '}
                    {wordProgress[currentCard.id]?.status === 'learned'
                      ? 'Öğrenildi'
                      : wordProgress[currentCard.id]?.status === 'review'
                      ? 'Tekrar'
                      : 'Yeni'}
                  </span>
                  {currentCard.article && (
                    <span className={`font-semibold ${ARTICLE_META[currentCard.article].colorClass}`}>
                      {ARTICLE_META[currentCard.article].label}
                    </span>
                  )}
                </div>

                <div className="my-auto py-4 text-center">
                  <div className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B2545]">
                    {currentCard.article && (
                      <span
                        className={`mr-2 font-semibold ${ARTICLE_META[currentCard.article].colorClass}`}
                      >
                        {currentCard.article}
                      </span>
                    )}
                    {currentCard.word}
                  </div>
                  {currentCard.plural && (
                    <p className="mt-2 text-xs text-[#64748B]">Çoğul: {currentCard.plural}</p>
                  )}
                </div>

                <div className="text-center text-xs text-[#64748B]">
                  Türkçe karşılığını görmek için karta dokunun
                </div>
              </div>

              {/* Back face */}
              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#CBD5E1] bg-[#FAFBFD] p-6 sm:p-8 shadow-xs">
                <div className="flex items-center justify-between text-xs text-[#5B6B82]">
                  <span>Türkçe Karşılığı</span>
                  <span className="font-semibold text-[#0B2545]">
                    {currentCard.article ? `${currentCard.article} ${currentCard.word}` : currentCard.word}
                  </span>
                </div>

                <div className="my-auto space-y-4 py-3 text-center">
                  <div className="font-display text-2xl sm:text-3xl font-bold text-[#1D4E89]">
                    {currentCard.translation}
                  </div>
                  <div className="mx-auto max-w-md border-t border-[#E3E9F2] pt-3">
                    <p className="text-sm font-medium text-[#0B2545]">{currentCard.exampleDe}</p>
                    <p className="mt-1 text-xs text-[#5B6B82]">{currentCard.exampleTr}</p>
                  </div>
                </div>

                <div className="text-center text-xs text-[#64748B]">
                  Aşağıdan bilginizi değerlendirin
                </div>
              </div>
            </div>
          </div>

          {/* Utility toolbar: Audio + Flip */}
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                speakGerman(
                  flipped
                    ? currentCard.exampleDe
                    : currentCard.article
                    ? `${currentCard.article} ${currentCard.word}`
                    : currentCard.word
                )
              }
              className="inline-flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-semibold text-[#0B2545] hover:bg-[#F1F5F9] min-h-[44px]"
            >
              <Volume2 className="h-4 w-4 text-[#1D4E89]" />
              <span>{flipped ? 'Örnek Cümleyi Dinle' : 'Telaffuzu Dinle'}</span>
            </button>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-semibold text-[#0B2545] hover:bg-[#F1F5F9] min-h-[44px]"
            >
              <RotateCw className="h-4 w-4 text-[#5B6B82]" />
              <span>Kartı Çevir</span>
            </button>
          </div>

          {/* Thumb-friendly Assessment Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => handleRate(false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3.5 text-sm font-semibold text-[#991B1B] hover:bg-[#FEE2E2] min-h-[52px]"
            >
              <X className="h-4 w-4" />
              <span>Bilmiyorum</span>
            </button>
            <button
              type="button"
              onClick={() => handleRate(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2A9D8F] px-4 py-3.5 text-sm font-semibold text-white hover:bg-[#228276] min-h-[52px]"
            >
              <Check className="h-4 w-4" />
              <span>Biliyorum</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
