import { useState } from 'react';
import { BookText, MessageSquare, Send, X } from 'lucide-react';
import type { ChatMessage, SampleQuestion } from '../data/sampleQuestions';

interface NotebookDocPreviewProps {
  questions: SampleQuestion[];
  activeQuestionId: string;
  onSelectQuestion: (id: string) => void;
  chatByQuestion: Record<string, ChatMessage[]>;
  onSendMessage: (questionId: string, text: string) => void;
}

export function NotebookDocPreview({
  questions,
  activeQuestionId,
  onSelectQuestion,
  chatByQuestion,
  onSendMessage,
}: NotebookDocPreviewProps) {
  const question =
    questions.find((q) => q.id === activeQuestionId) ?? questions[0];
  const [draft, setDraft] = useState('');
  const [replySheetOpen, setReplySheetOpen] = useState(false);

  const messages = chatByQuestion[question.id] ?? question.initialChat;

  const handleAsk = (text: string) => {
    const cleaned = text.trim();
    if (!cleaned) return;
    onSendMessage(question.id, cleaned);
    setReplySheetOpen(true);
    setDraft('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAsk(draft);
  };

  return (
    <div className="min-h-[calc(100vh-61px)] bg-white text-slate-900">
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 lg:grid-cols-[230px_minmax(0,1fr)]">
        {/* Ultra-minimal left outline */}
        <aside className="border-b border-slate-100 px-5 py-6 lg:sticky lg:top-[61px] lg:h-[calc(100vh-61px)] lg:border-r lg:border-b-0">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <BookText className="h-3.5 w-3.5" aria-hidden="true" />
            Outline
          </div>
          <nav aria-label="Document questions" className="mt-4 space-y-1">
            {questions.map((q) => {
              const active = q.id === question.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onSelectQuestion(q.id)}
                  className={`block w-full rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                    active
                      ? 'bg-[#FEF9C3]/80 font-semibold text-slate-900'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {q.number}. {q.title}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Open digital textbook canvas with margin notes */}
        <main className="px-6 pt-10 pb-44 sm:px-12 lg:px-16">
          <article className="mx-auto max-w-[920px]">
            <p className="text-xs text-slate-400">
              Chapter Practice · Question {question.number} · {question.subject}
            </p>
            <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance]">
              {question.title}
            </h1>
            <p className="mt-4 max-w-[65ch] text-lg leading-relaxed text-slate-700">
              {question.prompt}
            </p>

            {question.equationDisplay && (
              <p className="font-mono-math mt-6 inline-block rounded-lg bg-[#E0F2FE]/70 px-4 py-2 text-lg font-medium text-slate-950">
                {question.equationDisplay}
              </p>
            )}

            <hr className="my-6 border-slate-100" />

            {/* Steps paired with quiet margin notes */}
            <div className="space-y-6">
              {question.steps.map((step, idx) => (
                <div
                  key={step.id}
                  className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_220px] md:gap-10"
                >
                  <div>
                    <h2 className="text-base font-semibold text-slate-950">
                      <span className="rounded bg-[#FEF9C3] px-1.5 py-0.5">
                        Step {idx + 1}: {step.title}
                      </span>
                    </h2>
                    {step.formula && (
                      <p className="font-mono-math mt-2.5 text-sm font-medium text-slate-900">
                        {step.formula}
                      </p>
                    )}
                    <p className="mt-2 text-[15px] leading-relaxed text-slate-700">
                      {step.explanation}
                    </p>
                  </div>

                  {/* Clean margin annotation */}
                  <aside className="text-xs leading-relaxed text-slate-500 md:pt-1">
                    <span className="font-semibold text-slate-700">
                      Margin note:{' '}
                    </span>
                    {step.tip}
                  </aside>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="text-sm text-slate-500">
                Final Result:{' '}
                <span className="font-mono-math rounded bg-[#E0F2FE] px-2 py-0.5 text-base font-semibold text-slate-950">
                  {question.finalAnswer}
                </span>
              </p>
            </div>
          </article>
        </main>
      </div>

      {/* Expandable floating AI reply sheet */}
      {replySheetOpen && (
        <div
          className="fixed right-4 bottom-28 left-4 z-40 mx-auto max-w-[680px] rounded-2xl border border-slate-200 bg-white/98 p-4 shadow-2xl backdrop-blur-md lg:left-[230px]"
          role="region"
          aria-label="AI explanation replies"
        >
          <div className="mb-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900">
              <MessageSquare className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
              AI Notes · Q{question.number}
            </span>
            <button
              type="button"
              onClick={() => setReplySheetOpen(false)}
              aria-label="Close AI reply panel"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-slate-900 text-white'
                    : 'bg-[#F8FAFC] text-slate-700'
                }`}
              >
                {msg.text}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Floating bottom Ask AI command bar */}
      <div className="fixed right-4 bottom-5 left-4 z-30 mx-auto max-w-[680px] lg:left-[230px]">
        <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-2 shadow-xl backdrop-blur-md">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <label htmlFor="notebook-ai-input" className="sr-only">
              Ask AI about this explanation
            </label>
            <input
              id="notebook-ai-input"
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onFocus={() => {
                if (messages.length > 0) setReplySheetOpen(true);
              }}
              placeholder="Ask anything about Step 2 or request a Hinglish breakdown..."
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-950 px-4 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-slate-800"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              Ask
            </button>
          </form>

          <div className="mt-1.5 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5">
            {question.suggestedDoubts.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleAsk(chip)}
                className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 whitespace-nowrap shrink-0 transition-colors hover:bg-[#FEF9C3] hover:text-slate-900"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
