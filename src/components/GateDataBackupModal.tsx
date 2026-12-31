import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import type { GateQuestion, GateSubject } from '../data/gateQuestions';
import type { UserAnswerState } from '../utils/gateLogic';
import { APP_VERSION } from '../utils/appVersion';
import {
  validateBackupPayload,
  type GateBackupPayload,
} from '../utils/pwaUtils';

interface GateDataBackupModalProps {
  open: boolean;
  onClose: () => void;
  answers: Record<string, UserAnswerState>;
  customBank: {
    fileName: string;
    subjects: GateSubject[];
    questions: GateQuestion[];
  } | null;
  onRestore: (payload: GateBackupPayload) => void;
  onResetAll: () => void;
}

export function GateDataBackupModal({
  open,
  onClose,
  answers,
  customBank,
  onRestore,
  onResetAll,
}: GateDataBackupModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const answeredCount = Object.values(answers).filter((a) => a.checked).length;

  const handleExport = () => {
    const payload: GateBackupPayload = {
      app: 'GatePrep',
      version: APP_VERSION,
      exportedAt: new Date().toISOString(),
      answers,
      customBank,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gateprep-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatusMsg({ type: 'ok', text: 'JSON backup download ho gaya.' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const valid = validateBackupPayload(parsed);
      if (!valid) {
        setStatusMsg({
          type: 'err',
          text: 'Invalid backup file. Sirf GatePrep JSON backup upload karein.',
        });
        return;
      }
      onRestore(valid);
      setStatusMsg({
        type: 'ok',
        text: 'Backup successfully restore ho gaya!',
      });
    } catch {
      setStatusMsg({
        type: 'err',
        text: 'JSON file read nahi ho payi. File check karke retry karein.',
      });
    }
  };

  const handleConfirmedReset = () => {
    onResetAll();
    setConfirmReset(false);
    setStatusMsg({ type: 'ok', text: 'Saara local progress reset ho gaya.' });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="backup-modal-title"
              className="font-display text-base font-semibold text-slate-900"
            >
              Offline Data &amp; JSON Backup
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              100% progress aapke device ke localStorage mein saved hai ({answeredCount} attempted).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              onClose();
            }}
            aria-label="Close backup modal"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export JSON Backup
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Import JSON Backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        {statusMsg && (
          <p
            role="status"
            className={`mt-3 rounded-lg px-3 py-2 text-xs font-medium ${
              statusMsg.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800'
                : 'bg-amber-50 text-amber-900'
            }`}
          >
            {statusMsg.text}
          </p>
        )}

        <div className="mt-5 border-t border-slate-200 pt-4">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset All Local Progress
            </button>
          ) : (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3.5">
              <div className="flex items-start gap-2 text-xs text-red-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  Confirm reset? Saare saved answers, review flags, aur custom PDF data clear ho jayenge.
                </p>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleConfirmedReset}
                  className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
                >
                  Yes, Reset Everything
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
