import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallControl() {
  const {
    isInstalled,
    canPromptNatively,
    isIOS,
    inAppBrowser,
    insideIframe,
    triggerInstall,
  } = usePWAInstall();

  const [guideOpen, setGuideOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Synchronously hidden inside installed standalone PWAs
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (canPromptNatively && !insideIframe && !inAppBrowser) {
      const result = await triggerInstall();
      if (result === 'unavailable') {
        setGuideOpen(true);
      }
      return;
    }
    setGuideOpen(true);
  };

  const handleCopyUrl = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const currentUrl =
    typeof window !== 'undefined' ? window.location.href : './';

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 sm:px-3"
        aria-label="Install GatePrep app on your device"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden md:inline">Install App</span>
      </button>

      {guideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          onClick={() => setGuideOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Smartphone className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="install-guide-title"
                    className="font-display text-base font-semibold text-slate-900"
                  >
                    Install GatePrep Mobile App
                  </h2>
                  <p className="text-xs text-slate-500">
                    Offline practice &amp; standalone full-screen experience
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                aria-label="Close install guide"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {(insideIframe || inAppBrowser) && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">
                    {insideIframe
                      ? 'Direct install preview box mein browser block karta hai.'
                      : 'In-app browser detected (WhatsApp/Instagram).'}
                  </p>
                  <p className="mt-0.5 text-amber-800">
                    {insideIframe ? (
                      <>
                        Neeche <strong>Open in New Tab</strong> par click karein — alag browser tab mein <strong>Install App</strong> dabate hi direct install popup aa jayega.
                      </>
                    ) : (
                      <>
                        Neeche <strong>Copy URL</strong> karke Chrome (Android) ya Safari (iPhone) mein open karein, phir install karein.
                      </>
                    )}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-4 space-y-3 text-sm text-slate-700">
              {isIOS ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    iPhone / iPad (Safari)
                  </p>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed sm:text-sm">
                    <li>
                      Safari toolbar mein <strong>Share</strong> icon tap karein.
                    </li>
                    <li>
                      Neeche scroll karke <strong>Add to Home Screen</strong> select karein.
                    </li>
                    <li>
                      Top right mein <strong>Add</strong> dabaye — app ready!
                    </li>
                  </ol>
                </div>
              ) : (
                <>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Android (Chrome / Edge)
                    </p>
                    <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed sm:text-sm">
                      <li>Browser ke top-right <strong>⋮ (Menu)</strong> par tap karein.</li>
                      <li>
                        <strong>Install app</strong> ya <strong>Add to Home screen</strong> choose karein.
                      </li>
                    </ol>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Desktop (Chrome / Edge)
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed sm:text-sm">
                      Address bar ke right side par <strong>Install icon</strong> click karein.
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {insideIframe ? (
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 sm:text-sm"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  Open in New Tab
                </a>
              ) : null}

              <button
                type="button"
                onClick={handleCopyUrl}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                  insideIframe
                    ? 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                    : 'flex-1 bg-blue-700 text-white hover:bg-blue-800'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    URL Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy URL
                  </>
                )}
              </button>

              {canPromptNatively && !insideIframe && !inAppBrowser && (
                <button
                  type="button"
                  onClick={triggerInstall}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-semibold text-blue-800 hover:bg-blue-100"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Install Now
                </button>
              )}

              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
