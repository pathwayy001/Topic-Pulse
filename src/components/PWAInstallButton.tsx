import { useState, useEffect } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'subtle' | 'button';
  className?: string;
}

export function PWAInstallButton({
  variant = 'button',
  className = '',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowIOSGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showIOSGuide]);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'subtle'
            ? `inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-900 transition-colors whitespace-nowrap shrink-0 ${className}`
            : `tp-btn-secondary px-4 py-2 rounded-xl text-xs ${className}`
        }
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'subtle'
              ? `inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-900 transition-colors whitespace-nowrap shrink-0 ${className}`
              : `tp-btn-secondary px-4 py-2 rounded-xl text-xs ${className}`
          }
        >
          <Share className="w-3.5 h-3.5" aria-hidden="true" />
          Add to Home Screen
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C1424]/45 backdrop-blur-xs p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-white border border-slate-200/90 p-6 shadow-[0_24px_60px_-20px_rgba(12,20,36,0.28)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <h3
                  id="ios-install-title"
                  className="text-lg font-semibold text-[#0C1424] leading-snug"
                >
                  Install on iPhone or iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close instructions"
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-[#0C1424] hover:bg-slate-100"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="space-y-2.5 text-sm text-slate-600 leading-relaxed list-decimal list-inside">
                <li>
                  Tap the <strong className="text-[#0C1424]">Share</strong> button in the Safari
                  toolbar.
                </li>
                <li>
                  Scroll down and select{' '}
                  <strong className="text-[#0C1424]">Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong className="text-[#0C1424]">Add</strong> to launch TopicPulse like an
                  app.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full h-11 rounded-xl bg-[#0C1424] hover:bg-slate-800 text-white text-sm font-medium transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:right-auto z-50 inline-flex items-center justify-center sm:justify-start gap-2 rounded-xl bg-[#0C1424] border border-slate-700 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
      <span>Offline mode — curated topics remain available.</span>
    </div>
  );
}
