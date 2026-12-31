import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  MessageCircleQuestion,
  Send,
  X as XIcon,
} from 'lucide-react';
import type {
  ChatMessage,
  ConfidenceLevel,
  SampleQuestion,
} from '../data/sampleQuestions';
import { computeMasteryStats } from '../utils/studyLogic';

interface StudyCardsPreviewProps {
  questions: SampleQuestion[];
  activeQuestionId: string;
  onSelectQuestion: (id: string) => void;
  confidenceMap: Record<string, ConfidenceLevel>;
  onRateConfidence: (questionId: string, level: ConfidenceLevel) => void;
  chatByQuestion: Record<string, ChatMessage[]>;
  onSendMessage: (questionId: string, text: string) => void;
}

export function StudyCardsPreview({
  questions,
  activeQuestionId,
  onSelectQuestion,
  confidenceMap,
  onRateConfidence,
  chatByQuestion,
  onSendMessage,
}: StudyCardsPreviewProps) {
  const [deckFilter, setDeckFilter] = useState<'all' | 'review' | 'mastered'>('all');
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [askExpanded, setAskExpanded] = useState(true);
  const [draft, setDraft] = useState('');

  const stats = computeMasteryStats(questions, confidenceMap);
  const visibleQuestions = questions.filter((q) => {
    const level = confidenceMap[q.id] ?? 'unrated';
    if (deckFilter === 'review') return level === 'hard' || level === 'unrated';
    if (deckFilter === 'mastered') return level === 'easy';
    return true;
  });

  const activeQuestion =
    questions.find((q) => q.id === activeQuestionId) ?? questions[0];
  const pickedOption = selectedOptions[activeQuestion.id];
  const showExplanation = Boolean(pickedOption);
  const activeConfidence = confidenceMap[activeQuestion.id] ?? 'unrated';
  const messages = chatByQuestion[activeQuestion.id] ?? activeQuestion.initialChat;

  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (stats.percentMastered / 100) * circumference;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onSendMessage(activeQuestion.id, cleaned);
    setDraft('');
  };

  return (
    <div className="min-h-[calc(100vh-61px)] bg-[#F5F3EF] text-stone-900">
      <div className="mx-auto max-w-[1160px] px-5 py-7 sm:px-8">
        {/* Deck bar + mastery ring */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200/90 pb-5">
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="font-editorial text-xl font-semibold text-stone-900">
              Study Decks
            </h2>
            <div
              className="flex items-center gap-1 rounded-lg bg-stone-200/70 p-1"
              role="tablist"
              aria-label="Filter study deck"
            >
              {[
                { id: 'all', label: `All (${questions.length})` },
                { id: 'review', label: 'Needs Review' },
                { id: 'mastered', label: `Mastered (${stats.easyCount})` },
              ].map((tab) => {
                const active = deckFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() =>
                      setDeckFilter(tab.id as 'all' | 'review' | 'mastered')
                    }
                    className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <svg
              width="54"
              height="54"
              viewBox="0 0 54 54"
              className="-rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="27"
                cy="27"
                r={radius}
                fill="none"
                stroke="#E7E5E4"
                strokeWidth="5"
              />
              <circle
                cx="27"
                cy="27"
                r={radius}
                fill="none"
                stroke="#0F766E"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-300"
              />
            </svg>
            <div>
              <p className="font-mono-math text-lg font-semibold leading-none text-stone-900">
                {stats.percentMastered}%
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Mastery · {stats.rated}/{stats.total} rated
              </p>
            </div>
          </div>
        </div>

        {/* Card + jump strip */}
        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_168px]">
          <article className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
              <span>
                Question {activeQuestion.number} · {activeQuestion.subject} ·{' '}
                {activeQuestion.difficulty}
              </span>
              {activeConfidence !== 'unrated' && (
                <span className="font-medium text-teal-800 capitalize">
                  Marked {activeConfidence}
                </span>
              )}
            </div>

            <h1 className="font-editorial mt-3 text-2xl font-semibold text-stone-900 sm:text-3xl [text-wrap:balance]">
              {activeQuestion.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-stone-700">
              {activeQuestion.prompt}
            </p>

            {activeQuestion.equationDisplay && (
              <p className="font-mono-math mt-4 rounded-xl bg-[#F5F3EF] px-4 py-3 text-base font-medium text-stone-900">
                {activeQuestion.equationDisplay}
              </p>
            )}

            {/* Interactive MCQ options */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {activeQuestion.options.map((opt) => {
                const isPicked = pickedOption === opt.key;
                const isCorrect = opt.key === activeQuestion.correctKey;
                let style =
                  'border-stone-200 bg-white text-stone-800 hover:border-teal-600/50 hover:bg-stone-50';

                if (showExplanation && isCorrect) {
                  style = 'border-teal-700 bg-teal-700 text-white';
                } else if (showExplanation && isPicked && !isCorrect) {
                  style = 'border-amber-700 bg-amber-50 text-amber-950';
                }

                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() =>
                      setSelectedOptions((prev) => ({
                        ...prev,
                        [activeQuestion.id]: opt.key,
                      }))
                    }
                    className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-colors ${style}`}
                  >
                    <span>
                      <span className="font-mono-math mr-2 opacity-80">
                        {opt.key}.
                      </span>
                      {opt.text}
                    </span>
                    {showExplanation && isCorrect && (
                      <Check className="h-4 w-4 shrink-0" aria-label="Correct" />
                    )}
                    {showExplanation && isPicked && !isCorrect && (
                      <XIcon
                        className="h-4 w-4 shrink-0 text-amber-700"
                        aria-label="Incorrect"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {!showExplanation ? (
              <div className="mt-5 flex items-center justify-between rounded-xl border border-dashed border-stone-300 px-4 py-3.5">
                <span className="text-xs text-stone-500">
                  Pick an option above to check your answer and reveal the explanation.
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedOptions((prev) => ({
                      ...prev,
                      [activeQuestion.id]: activeQuestion.correctKey,
                    }))
                  }
                  className="text-xs font-semibold text-teal-800 whitespace-nowrap hover:underline"
                >
                  Show Answer
                </button>
              </div>
            ) : (
              <div className="mt-6 rounded-xl bg-[#F5F3EF] p-5">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-sm font-semibold text-stone-900">
                    Step-by-step explanation
                  </h2>
                  <span className="font-mono-math text-xs font-medium text-teal-800">
                    Answer: {activeQuestion.correctKey} ({activeQuestion.finalAnswer})
                  </span>
                </div>
                <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-stone-700">
                  {activeQuestion.steps.map((s, idx) => (
                    <li key={s.id}>
                      <span className="font-semibold text-stone-900">
                        {idx + 1}. {s.title}:
                      </span>{' '}
                      {s.explanation}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Confidence rating */}
            <div className="mt-6 grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'hard', label: 'Hard (Review)' },
                  { id: 'good', label: 'Good' },
                  { id: 'easy', label: 'Easy' },
                ] as const
              ).map((item) => {
                const selected = activeConfidence === item.id;
                let cls =
                  'border-stone-200 bg-white text-stone-700 hover:bg-stone-50';
                if (selected && item.id === 'hard') {
                  cls = 'border-amber-700 bg-amber-700 text-white';
                } else if (selected && item.id === 'good') {
                  cls = 'border-stone-900 bg-stone-900 text-white';
                } else if (selected && item.id === 'easy') {
                  cls = 'border-teal-700 bg-teal-700 text-white';
                }
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onRateConfidence(activeQuestion.id, item.id)}
                    className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors ${cls}`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Inline Ask AI Why */}
            <div className="mt-6 border-t border-stone-200/80 pt-5">
              <button
                type="button"
                onClick={() => setAskExpanded((prev) => !prev)}
                aria-expanded={askExpanded}
                className="flex w-full items-center justify-between text-left"
              >
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-stone-900">
                  <MessageCircleQuestion
                    className="h-4 w-4 text-teal-700"
                    aria-hidden="true"
                  />
                  Ask AI Why
                </span>
                {askExpanded ? (
                  <ChevronUp className="h-4 w-4 text-stone-500" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-stone-500" aria-hidden="true" />
                )}
              </button>

              {askExpanded && (
                <div className="mt-4 space-y-3">
                  <div className="max-h-52 space-y-2 overflow-y-auto">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                          msg.role === 'user'
                            ? 'bg-stone-100 text-stone-900'
                            : 'bg-teal-50/80 text-teal-950'
                        }`}
                      >
                        <span className="mr-1.5 text-xs font-semibold opacity-70">
                          {msg.role === 'user' ? 'You:' : 'Tutor:'}
                        </span>
                        {msg.text}
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSubmit} className="flex items-center gap-2">
                    <label htmlFor="cards-tutor-input" className="sr-only">
                      Ask why for Question {activeQuestion.number}
                    </label>
                    <input
                      id="cards-tutor-input"
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="Ask a follow-up question in English or Hinglish..."
                      className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/20"
                    />
                    <button
                      type="submit"
                      aria-label="Send question"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      Ask
                    </button>
                  </form>
                </div>
              )}
            </div>
          </article>

          {/* Right jump strip */}
          <aside>
            <p className="text-xs font-medium text-stone-500">Jump to Question</p>
            <div className="mt-3 grid grid-cols-3 gap-2 lg:grid-cols-2">
              {(visibleQuestions.length > 0 ? visibleQuestions : questions).map((q) => {
                const selected = q.id === activeQuestion.id;
                const level = confidenceMap[q.id] ?? 'unrated';
                let cls = 'bg-white text-stone-700 hover:bg-stone-100';
                if (selected) {
                  cls = 'bg-teal-700 text-white';
                } else if (level === 'easy') {
                  cls = 'bg-teal-100 text-teal-900';
                } else if (level === 'hard') {
                  cls = 'bg-amber-100 text-amber-900';
                }
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onSelectQuestion(q.id)}
                    aria-label={`Jump to Question ${q.number}: ${q.title}`}
                    className={`font-mono-math flex h-11 items-center justify-center rounded-lg text-sm font-semibold shadow-xs transition-colors ${cls}`}
                  >
                    {q.number}
                  </button>
                );
              })}
            </div>
            {visibleQuestions.length === 0 && (
              <p className="mt-3 text-xs text-stone-500">
                No cards in this deck filter yet. Rate a card below to sort it.
              </p>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
