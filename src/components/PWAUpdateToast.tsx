import { RefreshCw } from 'lucide-react';
import { usePWAUpdate } from '../hooks/usePWAUpdate';

export function PWAUpdateToast() {
  const { updateReady, remoteVersion, applyUpdate, dismissUpdate } =
    usePWAUpdate();

  if (!updateReady) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-sm rounded-2xl border border-blue-200 bg-white p-4 shadow-xl sm:left-auto sm:mx-0"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-semibold text-slate-900">
            Naya Update Ready hai
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            {remoteVersion
              ? `Version ${remoteVersion} available. Latest questions aur fixes paane ke liye refresh karein.`
              : 'App ka latest version download ho gaya hai. Refresh karke activate karein.'}
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={applyUpdate}
              className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
            >
              Update &amp; Refresh
            </button>
            <button
              type="button"
              onClick={dismissUpdate}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
            >
              Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
