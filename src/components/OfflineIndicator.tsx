import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 right-4 md:left-auto md:right-6 z-40 flex items-center gap-2.5 rounded-xl bg-[#0B2545] px-4 py-2.5 text-xs font-medium text-white shadow-lg border border-[#1D4E89]"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-[#2A9D8F]" />
      <span>Çevrimdışı mod — Kayıtlı kelime verileri kullanılıyor</span>
    </div>
  );
};
