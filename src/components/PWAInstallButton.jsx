import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../utils/i18n.jsx';

export default function PWAInstallButton({ compact = false }) {
  const { canInstall, isIos, isInstalled, install } = usePWAInstall();
  const { t } = useLanguage();
  const [showIosGuide, setShowIosGuide] = useState(false);

  if (isInstalled || (!canInstall && !isIos)) {
    return null;
  }

  return (
    <>
      {canInstall ? (
        <button
          type="button"
          onClick={install}
          className={
            compact
              ? 'min-h-[36px] px-3 py-1.5 rounded-xl bg-[#f5c518]/15 hover:bg-[#f5c518]/25 border border-[#f5c518]/35 text-[#facc15] text-xs font-bold flex items-center gap-1.5 transition'
              : 'w-full min-h-[44px] px-4 py-3 rounded-2xl bg-[#111114] hover:bg-[#18181c] border border-[#f5c518]/35 text-[#facc15] text-xs font-bold flex items-center justify-center gap-2 transition active:scale-[0.98]'
          }
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{t('installApp')}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setShowIosGuide(true)}
          className={
            compact
              ? 'min-h-[36px] px-3 py-1.5 rounded-xl bg-[#18181c] hover:bg-white/10 border border-white/10 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition'
              : 'w-full min-h-[44px] px-4 py-3 rounded-2xl bg-[#111114] hover:bg-[#18181c] border border-white/10 text-zinc-200 text-xs font-semibold flex items-center justify-center gap-2 transition active:scale-[0.98]'
          }
        >
          <Share className="w-4 h-4 shrink-0 text-[#facc15]" />
          <span>{t('installIos')}</span>
        </button>
      )}

      {showIosGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end justify-center p-4"
          onClick={() => setShowIosGuide(false)}
        >
          <div
            className="w-full max-w-md bg-[#111114] border border-white/10 rounded-3xl p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-zinc-50">{t('installIos')}</h3>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-100"
                aria-label={t('closeBtn')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Tap the <span className="font-semibold text-[#facc15]">Share</span> button in Safari, then choose <span className="font-semibold text-zinc-100">Add to Home Screen</span> to launch muggu full-screen offline.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
