import React from 'react';
import { 
  Filter, Calendar, Globe, X, 
  RotateCcw, Info, Settings, Search
} from 'lucide-react';

interface ControlDeckProps {
  selectedYear: string;
  setSelectedYear: (val: string) => void;
  selectedRegion: string;
  setSelectedRegion: (val: string) => void;
  onRefresh: () => void;
  refreshing: boolean;
  lastRefreshed: string | null;
}

export const ControlDeck: React.FC<ControlDeckProps> = ({
  selectedYear, setSelectedYear,
  selectedRegion, setSelectedRegion,
  onRefresh, refreshing, lastRefreshed
}) => {
  return (
    <aside className="glass border-r border-white/5 p-6 flex flex-col gap-10">
      {/* Branding */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
            <span className="text-white font-black text-lg">A</span>
          </div>
          <h1 className="text-lg font-black tracking-tight text-white uppercase">AutoData</h1>
        </div>
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-11">Analytical Engine v2.6</p>
      </div>

      {/* Global Slicers */}
      <div className="space-y-8">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <Calendar className="w-3 h-3 text-blue-400" /> Time Dimension
            </h2>
            {selectedYear && (
              <button 
                onClick={() => setSelectedYear('')}
                className="text-[9px] font-bold text-slate-600 hover:text-white transition-colors"
              >
                RESET
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2">
            {['2024', '2025', '2026'].map((year) => (
              <button
                key={year}
                onClick={() => setSelectedYear(year === selectedYear ? '' : year)}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all border ${
                  selectedYear === year 
                    ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20 translate-x-1' 
                    : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                }`}
              >
                CY {year}
                {selectedYear === year && <Info className="w-3 h-3 opacity-50" />}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <Globe className="w-3 h-3 text-emerald-400" /> Geographical
            </h2>
            {selectedRegion && (
              <button 
                onClick={() => setSelectedRegion('')}
                className="text-[9px] font-bold text-slate-600 hover:text-white transition-colors"
              >
                RESET
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2">
            {[
              { id: 'EU', label: 'European Union' },
              { id: 'USA', label: 'North America' },
              { id: 'DZ', label: 'Algeria (DZ)' }
            ].map((reg) => (
              <button
                key={reg.id}
                onClick={() => setSelectedRegion(reg.id === selectedRegion ? '' : reg.id)}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all border ${
                  selectedRegion === reg.id 
                    ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-600/20 translate-x-1' 
                    : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                }`}
              >
                {reg.label}
                {selectedRegion === reg.id && <Info className="w-3 h-3 opacity-50" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Persistence & Lifecycle */}
      <div className="mt-auto space-y-4 bg-white/5 p-4 rounded-2xl border border-white/5">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full ${refreshing ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></div>
          <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
            {refreshing ? 'ETL Syncing' : 'Warehouse Static'}
          </span>
        </div>
        <button
          onClick={onRefresh}
          disabled={refreshing}
          className="w-full flex items-center justify-center gap-2 py-3 bg-white text-slate-950 rounded-xl font-black text-xs hover:bg-slate-200 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
        >
          <RotateCcw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Cube
        </button>
        {lastRefreshed && (
          <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-slate-600">
            <span className="w-1 h-1 bg-slate-700 rounded-full"></span>
            Synced {lastRefreshed}
          </div>
        )}
      </div>

      {/* Bottom Nav Mock */}
      <div className="flex justify-around pt-2">
        <Settings className="w-4 h-4 text-slate-700 hover:text-slate-500 cursor-pointer" />
        <Search className="w-4 h-4 text-slate-700 hover:text-slate-500 cursor-pointer" />
        <Info className="w-4 h-4 text-slate-700 hover:text-slate-500 cursor-pointer" />
      </div>
    </aside>
  );
};
