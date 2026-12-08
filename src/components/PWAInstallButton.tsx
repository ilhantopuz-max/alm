import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled && variant === 'header') {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'header'
            ? 'inline-flex items-center gap-2 rounded-lg bg-[#1D4E89] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B2545] whitespace-nowrap shrink-0 min-h-[40px]'
            : 'inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4E89] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B2545] whitespace-nowrap min-h-[48px]'
        }
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>{isInstalled ? 'Uygulama Yüklü' : "Android'e Yükle"}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B2545]/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E3E9F2] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF3F9] text-[#1D4E89]">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h3 id="install-guide-title" className="text-base font-bold text-[#0B2545]">
                    {isIOS ? 'iPhone / iPad Kurulumu' : 'Android Cihaza Kurulum'}
                  </h3>
                  <p className="text-xs text-[#5B6B82]">Tam ekran ve çevrimdışı çalışma modu</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Kapat"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#5B6B82] hover:bg-[#F6F8FB] hover:text-[#0B2545]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-[#334155]">
                <li>1. Safari alt menüsündeki <strong>Paylaş</strong> simgesine dokunun.</li>
                <li>2. Listede aşağı kaydırıp <strong>Ana Ekrana Ekle</strong> seçeneğini seçin.</li>
                <li>3. Sağ üstteki <strong>Ekle</strong> butonuna dokunun.</li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-[#334155]">
                <li>1. Bu sayfayı Android telefonunuzda <strong>Google Chrome</strong> ile açın.</li>
                <li>2. Sağ üstteki üç nokta menüsüne (<strong>⋮</strong>) dokunun.</li>
                <li>
                  3. <strong>Uygulamayı yükle</strong> veya <strong>Ana ekrana ekle</strong> seçeneğini
                  onaylayın.
                </li>
                <li>4. ISN Lexi, cihazınıza bağımsız bir mobil uygulama simgesiyle eklenecektir.</li>
              </ol>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full sm:w-auto rounded-xl bg-[#0B2545] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4E89] min-h-[44px]"
              >
                Anladım
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
