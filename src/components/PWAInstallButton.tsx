import React, { useEffect, useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const isIOSDevice =
      /iphone|ipad|ipod/.test(ua) ||
      (ua.includes('macintosh') && (navigator.maxTouchPoints ?? 0) > 1);
    setIsIOS(isIOSDevice);

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        aria-label="Install Manjulika app"
        className={`flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-950/55 text-[#F5EFE6] transition-colors hover:bg-amber-900/65 whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3 py-2 text-xs font-medium' : 'px-3.5 py-2 text-xs font-semibold sm:text-sm'
        }`}
      >
        <Download className="h-4 w-4 text-amber-400" />
        <span className={compact ? '' : 'hidden sm:inline'}>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Install on iPhone or iPad"
          className={`flex items-center gap-2 rounded-lg border border-white/15 bg-[#120f12]/90 text-[#EAE2D6] transition-colors hover:border-amber-500/40 hover:text-amber-200 whitespace-nowrap shrink-0 cursor-pointer ${
            compact ? 'px-3 py-2 text-xs font-medium' : 'px-3 py-2 text-xs font-medium sm:px-3.5 sm:text-sm'
          }`}
        >
          <Share className="h-4 w-4 text-amber-400" />
          <span className={compact ? '' : 'hidden sm:inline'}>Install</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-5">
            <div className="w-full max-w-sm rounded-xl border border-amber-500/35 bg-[#120e11] p-6 text-[#EAE2D6] shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-xl font-bold text-[#F5EFE6]">
                  Install on iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="rounded-lg border border-white/12 p-1.5 text-[#A89E92] hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#C7BDB0]">
                <li>1. Tap the <strong className="text-amber-300">Share</strong> button in Safari.</li>
                <li>2. Scroll down and tap <strong className="text-amber-300">Add to Home Screen</strong>.</li>
                <li>3. Launch <strong className="text-[#F5EFE6]">Manjulika</strong> from your home screen in fullscreen.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-lg bg-amber-600 py-2.5 text-sm font-semibold text-white hover:bg-amber-500 cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      className="pointer-events-none fixed left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-amber-500/45 bg-[#1a120a]/95 px-3 py-1.5 text-[11px] font-medium text-amber-200 shadow-lg"
      style={{ top: 'max(8px, env(safe-area-inset-top))' }}
    >
      <WifiOff className="h-3.5 w-3.5 text-amber-400" />
      <span>Offline — Cached game loaded; live voice needs internet</span>
    </div>
  );
};
