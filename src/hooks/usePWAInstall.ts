import { useCallback, useEffect, useState } from 'react';
import {
  isIOSDevice,
  isInAppBrowser,
  isInsideIframe,
  isStandaloneDisplayMode,
} from '../utils/pwaUtils';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __deferredInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

export function usePWAInstall() {
  // Synchronous initial standalone check prevents flashing install UI inside an installed PWA
  const [isInstalled, setIsInstalled] = useState<boolean>(() =>
    isStandaloneDisplayMode()
  );
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(() =>
      typeof window !== 'undefined'
        ? (window.__deferredInstallPrompt ?? null)
        : null
    );
  const [isIOS] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? isIOSDevice(navigator.userAgent) : false
  );
  const [inAppBrowser] = useState<boolean>(() =>
    typeof navigator !== 'undefined'
      ? isInAppBrowser(navigator.userAgent)
      : false
  );
  const [insideIframe] = useState<boolean>(() => isInsideIframe());

  useEffect(() => {
    const syncPrompt = () => {
      setDeferredPrompt(window.__deferredInstallPrompt ?? null);
    };

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      window.__deferredInstallPrompt = event as BeforeInstallPromptEvent;
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      window.__deferredInstallPrompt = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
    };

    const media = window.matchMedia?.('(display-mode: standalone)');
    const handleDisplayMode = () => {
      if (isStandaloneDisplayMode()) {
        setIsInstalled(true);
        setDeferredPrompt(null);
        window.__deferredInstallPrompt = null;
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('gateprep-beforeinstallprompt', syncPrompt);
    window.addEventListener('appinstalled', handleInstalled);
    window.addEventListener('gateprep-appinstalled', handleInstalled);
    media?.addEventListener?.('change', handleDisplayMode);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('gateprep-beforeinstallprompt', syncPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
      window.removeEventListener('gateprep-appinstalled', handleInstalled);
      media?.removeEventListener?.('change', handleDisplayMode);
    };
  }, []);

  const triggerInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    const promptEvent = deferredPrompt ?? window.__deferredInstallPrompt ?? null;
    if (!promptEvent) {
      return 'unavailable';
    }

    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      // Always clear consumed prompt immediately to prevent stale-event errors
      window.__deferredInstallPrompt = null;
      setDeferredPrompt(null);
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      return outcome;
    } catch {
      window.__deferredInstallPrompt = null;
      setDeferredPrompt(null);
      return 'unavailable';
    }
  }, [deferredPrompt]);

  return {
    isInstalled,
    canPromptNatively: Boolean(deferredPrompt),
    isIOS,
    inAppBrowser,
    insideIframe,
    triggerInstall,
  };
}
