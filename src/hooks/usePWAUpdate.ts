import { useCallback, useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { APP_VERSION } from '../utils/appVersion';
import { isNewerVersion } from '../utils/pwaUtils';

export function usePWAUpdate() {
  const [remoteVersion, setRemoteVersion] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);

  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError(error) {
      console.warn('SW registration skipped:', error);
    },
  });

  const checkVersionJson = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    try {
      const response = await fetch(`./version.json?t=${Date.now()}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
      });
      if (!response.ok) return;
      const contentType = response.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) return;
      const data = (await response.json()) as { version?: unknown };
      if (
        typeof data.version === 'string' &&
        isNewerVersion(APP_VERSION, data.version)
      ) {
        setRemoteVersion(data.version);
        setDismissed(false);
      }
    } catch {
      // Offline or unreachable — stay silent
    }
  }, []);

  useEffect(() => {
    void checkVersionJson();

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void checkVersionJson();
      }
    };
    const onFocus = () => {
      void checkVersionJson();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', onFocus);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', onFocus);
    };
  }, [checkVersionJson]);

  const updateReady = !dismissed && (needRefresh || Boolean(remoteVersion));

  const applyUpdate = useCallback(async () => {
    try {
      if (needRefresh) {
        await updateServiceWorker(true);
      }
      if (typeof caches !== 'undefined') {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch {
      // Fallback to hard reload
    }
    window.location.reload();
  }, [needRefresh, updateServiceWorker]);

  const dismissUpdate = useCallback(() => {
    setDismissed(true);
  }, []);

  return {
    updateReady,
    remoteVersion,
    currentVersion: APP_VERSION,
    applyUpdate,
    dismissUpdate,
  };
}
