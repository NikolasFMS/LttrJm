import { useEffect, useState, useCallback } from 'react';
import { GameState } from '../types/game';
import { saveGameState, STORAGE_PREFIX } from '../utils/storage';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const APP_CACHE_PREFIX = 'letterjam-98c87276';

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isReinstalling, setIsReinstalling] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const isIOSDevice =
      /iphone|ipad|ipod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  /**
   * Safely reinstalls / refreshes the app & Service Worker cache ONLY for this app's scope,
   * while guaranteeing full preservation of the current game save and NEVER touching
   * any other GitHub Pages apps or their localStorage/caches on the same domain.
   */
  const reinstallPreservingSave = useCallback(async (currentState?: GameState) => {
    setIsReinstalling(true);
    try {
      // 1. Force-save current state and create a redundant backup snapshot
      if (currentState) {
        saveGameState(currentState);
        try {
          sessionStorage.setItem(`${STORAGE_PREFIX}_reinstall_backup`, JSON.stringify(currentState));
        } catch {
          // ignore sessionStorage quota errors
        }
      }

      // Compute current app scope path (e.g. "/letterjam/" on GitHub Pages or "/" locally)
      const currentDir = window.location.pathname.replace(/[^/]*$/, '');
      const currentScopeOriginPath = `${window.location.origin}${currentDir}`;

      // 2. Delete ONLY caches belonging to THIS app (never other apps on github.io!)
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map((name) => {
            const isOurNamedCache = name.includes(APP_CACHE_PREFIX);
            const isOurWorkboxPrecache =
              name.startsWith('workbox-precache') &&
              (name.includes(currentScopeOriginPath) || name.includes(currentDir));
            if (isOurNamedCache || isOurWorkboxPrecache) {
              return caches.delete(name);
            }
            return Promise.resolve(false);
          })
        );
      }

      // 3. Unregister ONLY the Service Worker scoped to THIS app directory
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.getRegistration('./');
        if (registration && registration.scope === currentScopeOriginPath) {
          await registration.unregister();
        } else {
          const allRegs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(
            allRegs
              .filter((r) => r.scope === currentScopeOriginPath)
              .map((r) => r.unregister())
          );
        }
      }

      // 4. Reload cleanly with cache-busting query param (stripped on next boot)
      const url = new URL(window.location.href);
      url.searchParams.set('reinstalled', String(Date.now()));
      window.location.replace(url.toString());
    } catch (err) {
      console.error('Reinstall error:', err);
      setIsReinstalling(false);
      window.location.reload();
    }
  }, []);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    isReinstalling,
    install,
    reinstallPreservingSave
  };
}
