import { QuizQuestion, QuestionType, Word, WordProgress } from '../types/lexi';

const DAY_MS = 24 * 60 * 60 * 1000;

export function updateSpacedRepetition(
  prev: WordProgress | undefined,
  wordId: string,
  correct: boolean,
  now = Date.now()
): WordProgress {
  const current: WordProgress = prev ?? {
    wordId,
    status: 'new',
    correctCount: 0,
    wrongCount: 0,
    streak: 0,
    intervalDays: 0,
    dueAt: now,
    lastReviewedAt: now,
  };

  if (correct) {
    const nextStreak = current.streak + 1;
    const nextInterval =
      nextStreak === 1 ? 1 : nextStreak === 2 ? 3 : Math.min(30, Math.round(current.intervalDays * 2.2));
    const status = nextStreak >= 3 ? 'learned' : 'learning';
    return {
      wordId,
      status,
      correctCount: current.correctCount + 1,
      wrongCount: current.wrongCount,
      streak: nextStreak,
      intervalDays: nextInterval,
      dueAt: now + nextInterval * DAY_MS,
      lastReviewedAt: now,
    };
  }

  return {
    wordId,
    status: 'review',
    correctCount: current.correctCount,
    wrongCount: current.wrongCount + 1,
    streak: 0,
    intervalDays: 0,
    dueAt: now,
    lastReviewedAt: now,
  };
}

export function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase('de-DE')
    .replace(/\s+/g, ' ');
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildQuestions(
  unitWords: Word[],
  allWords: Word[],
  limit = 10,
  allowedTypes: QuestionType[] = ['de2tr', 'tr2de', 'article', 'spelling', 'listening']
): QuizQuestion[] {
  const pool = shuffle(unitWords).slice(0, Math.min(limit, unitWords.length));
  const distractorPool = unitWords.length >= 4 ? unitWords : allWords;

  return pool.map((word, idx) => {
    const eligibleTypes = allowedTypes.filter((t) => {
      if (t === 'article') return Boolean(word.article);
      return true;
    });
    const chosenType = eligibleTypes[idx % eligibleTypes.length] ?? 'de2tr';

    const wrongTrOptions = shuffle(
      distractorPool.filter((w) => w.id !== word.id && w.translation !== word.translation)
    )
      .slice(0, 3)
      .map((w) => w.translation);

    const wrongDeOptions = shuffle(
      distractorPool.filter((w) => w.id !== word.id && w.word !== word.word)
    )
      .slice(0, 3)
      .map((w) => (w.article ? `${w.article} ${w.word}` : w.word));

    if (chosenType === 'article' && word.article) {
      return {
        id: `${word.id}-art-${idx}`,
        wordId: word.id,
        type: 'article',
        prompt: word.word,
        sub: `Doğru artikeli seçin · ${word.translation}`,
        word: `${word.article} ${word.word}`,
        answer: word.article,
        options: ['der', 'die', 'das'],
        isInput: false,
      };
    }

    if (chosenType === 'tr2de') {
      const fullDe = word.article ? `${word.article} ${word.word}` : word.word;
      return {
        id: `${word.id}-tr2de-${idx}`,
        wordId: word.id,
        type: 'tr2de',
        prompt: word.translation,
        sub: 'Almanca karşılığını seçin',
        word: fullDe,
        answer: fullDe,
        options: shuffle([fullDe, ...wrongDeOptions]),
        isInput: false,
      };
    }

    if (chosenType === 'spelling') {
      return {
        id: `${word.id}-spell-${idx}`,
        wordId: word.id,
        type: 'spelling',
        prompt: word.translation,
        sub: word.article ? 'Almanca kelimeyi yazın (artikel olmadan)' : 'Almanca karşılığını yazın',
        word: word.word,
        answer: word.word,
        options: [],
        isInput: true,
      };
    }

    if (chosenType === 'listening') {
      const fullDe = word.article ? `${word.article} ${word.word}` : word.word;
      return {
        id: `${word.id}-listen-${idx}`,
        wordId: word.id,
        type: 'listening',
        prompt: 'Telaffuzu dinleyin ve Türkçe karşılığını seçin',
        sub: 'Ses butonuna dokunun',
        word: fullDe,
        answer: word.translation,
        options: shuffle([word.translation, ...wrongTrOptions]),
        isInput: false,
      };
    }

    // default de2tr
    const fullDe = word.article ? `${word.article} ${word.word}` : word.word;
    return {
      id: `${word.id}-de2tr-${idx}`,
      wordId: word.id,
      type: 'de2tr',
      prompt: fullDe,
      sub: 'Türkçe anlamını seçin',
      word: fullDe,
      answer: word.translation,
      options: shuffle([word.translation, ...wrongTrOptions]),
      isInput: false,
    };
  });
}

export function speakGerman(text: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'de-DE';
    utterance.rate = 0.92;
    const voices = window.speechSynthesis.getVoices();
    const deVoice = voices.find((v) => v.lang.toLowerCase().startsWith('de'));
    if (deVoice) {
      utterance.voice = deVoice;
    }
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLast7Days(): { key: string; label: string }[] {
  const dayNames = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const list: { key: string; label: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    list.push({
      key: getTodayKey(dt),
      label: dayNames[dt.getDay()],
    });
  }
  return list;
}
