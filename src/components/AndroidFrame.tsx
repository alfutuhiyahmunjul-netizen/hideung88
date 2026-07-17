import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Signal, Smartphone, Monitor, Clock } from 'lucide-react';

interface AndroidFrameProps {
  children: React.ReactNode;
}

export default function AndroidFrame({ children }: AndroidFrameProps) {
  const [viewMode, setViewMode] = useState<'phone' | 'pos'>('pos');
  const [timeStr, setTimeStr] = useState('');

  // Update clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hrs = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      setTimeStr(`${hrs}:${mins}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-bg-tech text-slate-100 flex flex-col transition-colors duration-300">
      {/* Technical System Header & Mode Switcher */}
      <header className="bg-surface-tech border-b-1.5 border-border-tech px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 z-50">
        <div className="flex items-center gap-4">
          <div className="font-syne text-lg uppercase tracking-tight flex items-center gap-2 text-white">
            KasirPintar <span className="font-mono text-[9px] font-bold text-accent-tech border border-accent-tech/40 px-1.5 py-0.5 rounded bg-accent-tech/5">V3.0.0</span>
          </div>
          <div className="hidden sm:block font-mono text-[10px] text-slate-500 tracking-wide">
            SYS_TIME: {timeStr} // NODE_ID: {viewMode === 'phone' ? 'ANDROID_HP_01' : 'ANDROID_TAB_01'}
          </div>
        </div>

        <div className="flex items-center bg-[#09090b] p-1 rounded border border-border-tech">
          <button
            onClick={() => setViewMode('phone')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded text-[10px] font-mono font-bold transition-all uppercase ${
              viewMode === 'phone'
                ? 'bg-accent-tech text-[#111113]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            Android HP
          </button>
          <button
            onClick={() => setViewMode('pos')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded text-[10px] font-mono font-bold transition-all uppercase ${
              viewMode === 'pos'
                ? 'bg-accent-tech text-[#111113]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            Android Tablet
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex items-center justify-center p-4 overflow-hidden relative bg-bg-tech">
        
        {viewMode === 'phone' ? (
          /* Android Smartphone Frame Wrapper */
          <div className="relative w-full max-w-[400px] h-[820px] rounded-[52px] border-[12px] border-[#18181b] bg-[#09090b] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden ring-1 ring-border-tech">
            {/* Front Camera Notch/Punch-hole */}
            <div className="absolute top-3 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-zinc-950 rounded-full z-50 flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                <div className="w-1 h-1 rounded-full bg-blue-900" />
              </div>
            </div>

            {/* Ear Speaker */}
            <div className="absolute top-1 left-1/2 transform -translate-x-1/2 w-16 h-1 bg-zinc-800 rounded-full z-50" />

            {/* Simulated Android Status Bar */}
            <div className="h-10 bg-[#09090b] text-white px-7 flex items-center justify-between text-xs font-mono select-none z-40 relative border-b border-border-tech">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-accent-tech" />
                <span className="text-slate-300">{timeStr}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-300">
                <Signal className="w-3.5 h-3.5 text-accent-tech" />
                <span className="text-[9px]">4G</span>
                <Wifi className="w-3.5 h-3.5 text-accent-tech" />
                <div className="flex items-center gap-0.5">
                  <Battery className="w-4 h-4 text-accent-tech" />
                  <span className="text-[9px]">98%</span>
                </div>
              </div>
            </div>

            {/* The Actual Application Interface */}
            <div className="flex-1 bg-bg-tech text-white overflow-y-auto no-scrollbar flex flex-col relative rounded-t-[4px]">
              {children}
            </div>

            {/* Bottom Android Soft Navigation Bar */}
            <div className="h-12 bg-[#09090b] flex items-center justify-around px-8 select-none z-40 border-t border-border-tech">
              {/* Back Button */}
              <button className="p-2 text-slate-500 hover:text-accent-tech active:scale-75 transition-transform">
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
                </svg>
              </button>
              {/* Home Button (Circle) */}
              <button className="p-2 text-slate-500 hover:text-accent-tech active:scale-75 transition-transform">
                <div className="w-4.5 h-4.5 rounded-full border-2 border-current" />
              </button>
              {/* Recents Button (Square) */}
              <button className="p-2 text-slate-500 hover:text-accent-tech active:scale-75 transition-transform">
                <div className="w-4 h-4 rounded-sm border-2 border-current" />
              </button>
            </div>
          </div>
        ) : (
          /* Full Wide Tablet Mode - beautiful, seamless POS viewport */
          <div className="w-full h-full max-w-7xl h-[800px] bg-bg-tech text-white rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-border-tech relative">
            
            {/* Tablet Status Bar */}
            <div className="h-9 bg-[#09090b] text-white px-6 flex items-center justify-between text-xs font-mono select-none z-10 border-b border-border-tech">
              <div className="flex items-center gap-2">
                <span className="bg-accent-tech/10 border border-accent-tech/30 px-2 py-0.5 rounded text-[9px] text-accent-tech font-bold uppercase tracking-wider">TABLET POS MODE</span>
                <span className="text-slate-300 font-mono">{timeStr}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <span className="text-[10px] text-slate-400">NET: 4G LTE // ST_MEM: 98%</span>
                <Signal className="w-3.5 h-3.5 text-accent-tech" />
                <Wifi className="w-3.5 h-3.5 text-accent-tech" />
                <Battery className="w-4 h-4 text-accent-tech" />
                <span className="text-[10px] text-slate-400">100% (CHARGING)</span>
              </div>
            </div>

            {/* Tablet app viewport */}
            <div className="flex-1 overflow-hidden flex flex-col bg-bg-tech">
              {children}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
