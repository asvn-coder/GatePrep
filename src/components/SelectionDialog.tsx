import { useEffect, useRef, useState } from 'react';
import { Check, Copy, FileUp, X } from 'lucide-react';
import {
  DESIGN_OPTIONS,
  type SelectableDesign,
} from '../data/sampleQuestions';

interface SelectionDialogProps {
  open: boolean;
  selectedDesign: SelectableDesign;
  onSelectDesign: (design: SelectableDesign) => void;
  onClose: () => void;
}

export function SelectionDialog({
  open,
  selectedDesign,
  onSelectDesign,
  onClose,
}: SelectionDialogProps) {
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      closeRef.current?.focus();
    }
  }, [open]);

  if (!open) return null;

  const chosen =
    DESIGN_OPTIONS.find((opt) => opt.id === selectedDesign) ?? DESIGN_OPTIONS[0];
  const replyText = `I like "${chosen.name}". Ab main apna PDF bhej raha hoon — isi design mein saare solved questions, explanations, aur AI Tutor backend ke sath website bana do.`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(replyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="selection-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 text-slate-900 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-indigo-700">
              Next Step · Share Your PDF
            </p>
            <h2
              id="selection-dialog-title"
              className="font-display mt-1 text-xl font-semibold text-slate-900"
            >
              Confirm your preferred UI/UX
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {DESIGN_OPTIONS.map((opt) => {
            const active = opt.id === selectedDesign;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectDesign(opt.id)}
                className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50 text-blue-950'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="block truncate">{opt.name}</span>
                <span className="mt-0.5 block text-[10px] font-normal text-slate-500">
                  {opt.batch === 'new' ? 'New concept' : 'Previous'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-start gap-3">
            <FileUp
              className="mt-0.5 h-5 w-5 shrink-0 text-indigo-700"
              aria-hidden="true"
            />
            <div className="text-sm leading-relaxed text-slate-700">
              <p className="font-semibold text-slate-900">
                Selected: {chosen.name}
              </p>
              <p className="mt-1">
                Ab chat mein mujhe apna <strong>PDF attach</strong> karein aur
                likh dein ki aapko <strong>{chosen.name}</strong> pasand aaya —
                main exact isi look ke saath saare solved questions, detailed
                explanations, aur live AI Doubt-Solver backend build kar dunga.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                Copied Reply
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Choice Message
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-indigo-700 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-indigo-800"
          >
            Keep Exploring
          </button>
        </div>
      </div>
    </div>
  );
}
