import React from 'react';
import { 
  ArrowUpRight, ArrowDownRight, 
  ExternalLink, Hash, Calendar, Tag
} from 'lucide-react';

interface DataTableProps {
  data: any[];
}

export const DataTable: React.FC<DataTableProps> = ({ data }) => {
  if (data.length === 0) {
    return (
      <div className="bg-white/2 border border-dashed border-white/5 rounded-3xl p-12 text-center">
        <p className="text-slate-600 font-black uppercase tracking-[0.2em] text-xs">Ledger Empty: Adjust Filters to Fetch Events</p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-[2rem] border border-white/5 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/2 border-b border-white/5">
              <th className="p-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                <div className="flex items-center gap-2"><Tag className="w-3 h-3" /> Unified Part</div>
              </th>
              <th className="p-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                <div className="flex items-center gap-2"><Calendar className="w-3 h-3" /> Date</div>
              </th>
              <th className="p-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                <div className="flex items-center gap-2"><Hash className="w-3 h-3" /> Source</div>
              </th>
              <th className="p-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">
                Value (USD)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/2">
            {data.slice(0, 50).map((row, i) => (
              <tr key={i} className="hover:bg-white/2 transition-colors group">
                <td className="p-5">
                  <span className="text-xs font-bold text-slate-300 group-hover:text-white transition-colors">
                    {row.unified_part}
                  </span>
                </td>
                <td className="p-5">
                  <span className="text-xs font-mono text-slate-500">
                    {row.event_date}
                  </span>
                </td>
                <td className="p-5">
                  <span className={`px-2 py-0.5 rounded-md text-[9px] font-black tracking-widest uppercase border ${
                    row.source === 'SALES' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                    row.source === 'MARKETING' ? 'bg-pink-500/10 text-pink-400 border-pink-500/20' :
                    'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}>
                    {row.source}
                  </span>
                </td>
                <td className="p-5 text-right font-mono text-xs">
                  <div className="flex items-center justify-end gap-2 text-white font-bold">
                    ${row.value_usd?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    <ArrowUpRight className="w-3 h-3 text-emerald-500" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length > 50 && (
        <div className="p-4 bg-white/2 border-t border-white/5 text-center">
          <button className="text-[10px] font-black text-slate-500 hover:text-white uppercase tracking-widest flex items-center justify-center gap-2 mx-auto transition-colors">
            Show all {data.length} records <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};
