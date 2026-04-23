import { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { 
  Database, TrendingUp, Wallet, Percent, 
  ChevronRight, AlertCircle, Terminal, 
  Activity, ShieldCheck, Zap
} from 'lucide-react';
import { SalesMarketingROIChart, SalesTrendChart } from './components/Charts';
import { DataTable } from './components/DataTable';
import { ControlDeck } from './components/ControlDeck';

const API_BASE = 'http://localhost:8000/api';

function App() {
  const [cubeData, setCubeData] = useState([]);
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  // Filters
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');

  const addLog = (msg: string) => {
    setLogs(prev => [msg, ...prev].slice(0, 5));
  };

  // Roll-up Calculations
  const stats = useMemo(() => {
    const totalSales = cubeData.reduce((sum, d) => sum + (d.total_sales_usd || 0), 0);
    const totalMarketing = cubeData.reduce((sum, d) => sum + (d.total_marketing_spend_usd || 0), 0);
    const roi = totalMarketing > 0 ? (totalSales / totalMarketing) : 0;
    return { totalSales, totalMarketing, roi };
  }, [cubeData]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    addLog(`Initiating fetch for Year: ${selectedYear || 'All'}, Region: ${selectedRegion || 'All'}`);
    try {
      const params: any = {};
      if (selectedYear) params.year = selectedYear;
      if (selectedRegion) params.region = selectedRegion;

      const [cubeRes, rawRes] = await Promise.all([
        axios.get(`${API_BASE}/cube-data`, { params }),
        axios.get(`${API_BASE}/raw-integrated`, { params })
      ]);
      
      setCubeData(cubeRes.data);
      setRawData(rawRes.data);
      setError(null);
      addLog(`Successful payload: ${cubeRes.data.length} cube records, ${rawRes.data.length} events.`);
    } catch (err: any) {
      setError("Analytical Gateway Timeout. Check backend service.");
      addLog("ERROR: API endpoint unreachable.");
    } finally {
      setLoading(false);
    }
  }, [selectedYear, selectedRegion]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setError(null);
    try {
      await axios.post(`${API_BASE}/refresh`);
      await fetchData();
      setLastRefreshed(new Date().toLocaleTimeString());
      addLog("SUCCESS: Warehouse cube refreshed.");
    } catch (err: any) {
      setError("Failed to trigger warehouse re-indexing.");
      addLog("ERROR: Refresh trigger failed.");
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="sidebar-grid min-h-screen">
      
      {/* 1. Control Deck (Slicers) */}
      <ControlDeck 
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        selectedRegion={selectedRegion}
        setSelectedRegion={setSelectedRegion}
        onRefresh={handleRefresh}
        refreshing={refreshing}
        lastRefreshed={lastRefreshed}
      />

      {/* 2. Primary Insight Panel */}
      <main className="p-8 md:p-12 overflow-y-auto bg-slate-950/20">
        
        {/* Header Section */}
        <header className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl font-black text-white tracking-tighter mb-2">Operational Analytics</h2>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 uppercase tracking-widest border border-white/5 px-2 py-1 rounded-md">
                <Activity className="w-3 h-3 text-blue-500" /> Active
              </span>
              <span className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 uppercase tracking-widest border border-white/5 px-2 py-1 rounded-md">
                <ShieldCheck className="w-3 h-3 text-emerald-500" /> Verified 2026
              </span>
            </div>
          </div>
          
          <div className="hidden lg:flex items-center gap-8 text-right">
            <div>
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">Compute Mode</p>
              <p className="text-xs font-bold text-slate-400">DuckDB Multi-process</p>
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">Latency</p>
              <p className="text-xs font-bold text-slate-400 flex items-center justify-end gap-1.5">
                <Zap className="w-3 h-3 text-amber-500 fill-amber-500" /> 12ms
              </p>
            </div>
          </div>
        </header>

        {/* KPI Grid (Roll-up Visualization) */}
        <section className={`grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 transition-all duration-500 ${loading ? 'blur-sm opacity-50' : ''}`}>
          <div className="glass-card hover:neon-border-blue p-8 rounded-[2.5rem] relative overflow-hidden group transition-all">
            <div className="flex items-center justify-between mb-6">
              <div className="p-4 bg-blue-600/10 rounded-2xl group-hover:scale-110 transition-transform">
                <TrendingUp className="w-8 h-8 text-blue-500" />
              </div>
              <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Revenue Roll-up</div>
            </div>
            <div className="text-4xl font-black text-white tracking-tight mb-2">
              ${(stats.totalSales / 1000).toFixed(1)}k
            </div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] leading-relaxed">
              Gross Performance across selected slice
            </p>
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 blur-[80px] rounded-full"></div>
          </div>

          <div className="glass-card hover:neon-border-blue p-8 rounded-[2.5rem] relative overflow-hidden group transition-all">
            <div className="flex items-center justify-between mb-6">
              <div className="p-4 bg-rose-600/10 rounded-2xl group-hover:scale-110 transition-transform">
                <Wallet className="w-8 h-8 text-rose-500" />
              </div>
              <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Ad Spend Burn</div>
            </div>
            <div className="text-4xl font-black text-white tracking-tight mb-2">
              ${(stats.totalMarketing / 1000).toFixed(1)}k
            </div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] leading-relaxed">
              Aggregated marketing investment
            </p>
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-600/5 blur-[80px] rounded-full"></div>
          </div>

          <div className="glass-card hover:neon-border-blue p-8 rounded-[2.5rem] relative overflow-hidden group transition-all">
            <div className="flex items-center justify-between mb-6">
              <div className="p-4 bg-amber-600/10 rounded-2xl group-hover:scale-110 transition-transform">
                <Percent className="w-8 h-8 text-amber-500" />
              </div>
              <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Efficiency ROI</div>
            </div>
            <div className="text-4xl font-black text-white tracking-tight mb-2">
              {stats.roi.toFixed(2)}<span className="text-xl text-slate-600 ml-1">x</span>
            </div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] leading-relaxed">
              Sales volume per dollar spent
            </p>
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-600/5 blur-[80px] rounded-full"></div>
          </div>
        </section>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-3xl flex items-center gap-6 mb-12 text-red-400">
            <AlertCircle className="w-8 h-8 flex-shrink-0" />
            <div>
              <p className="font-black text-xs uppercase tracking-widest mb-1">Gateway Exception</p>
              <p className="text-sm font-bold opacity-80">{error}</p>
            </div>
            <button onClick={fetchData} className="ml-auto px-6 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-full text-xs font-black transition-all">RETRY</button>
          </div>
        )}

        {/* Charts & Analytics */}
        <div className={`grid grid-cols-1 xl:grid-cols-2 gap-10 mb-12 transition-all duration-500 ${loading ? 'blur-sm opacity-50' : ''}`}>
          <SalesTrendChart data={cubeData} />
          <SalesMarketingROIChart data={cubeData} />
        </div>

        {/* Lower Grid: Logs & Table */}
        <div className="grid grid-cols-1 gap-10">
          
          <div className="space-y-6">
            <div className="flex items-center gap-3 ml-2">
              <div className="w-1 h-6 bg-blue-600 rounded-full shadow-[0_0_10px_rgba(37,99,235,0.8)]"></div>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">Drill-down Ledger</h3>
            </div>
            <DataTable data={rawData} />
          </div>

          {/* System Console Footer */}
          <div className="glass-card p-6 rounded-3xl border border-white/5 bg-black/40">
            <div className="flex items-center gap-2 mb-4">
              <Terminal className="w-4 h-4 text-slate-600" />
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Analytical Gateway Console</span>
            </div>
            <div className="font-mono text-[11px] space-y-2">
              {logs.map((log, i) => (
                <div key={i} className={`flex items-start gap-4 ${i === 0 ? 'text-blue-400' : 'text-slate-600'}`}>
                  <span className="opacity-30">[{new Date().toLocaleTimeString()}]</span>
                  <span>{log}</span>
                </div>
              ))}
              {logs.length === 0 && <div className="text-slate-800">No events logged in this session...</div>}
            </div>
          </div>

        </div>

        <footer className="mt-20 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8 text-slate-700">
          <div className="flex items-center gap-6">
            <Database className="w-6 h-6 opacity-30" />
            <p className="text-[10px] font-black uppercase tracking-[0.2em] max-w-xs text-center md:text-left">
              Engineered with High-Performance DuckDB OLAP Cube & Multi-Agent ETL Pipeline
            </p>
          </div>
          <div className="flex items-center gap-12 font-black text-[10px] uppercase tracking-tighter">
            <span className="hover:text-slate-400 cursor-help flex items-center gap-2">
              <ChevronRight className="w-3 h-3" /> System Status
            </span>
            <span className="hover:text-slate-400 cursor-help flex items-center gap-2">
              <ChevronRight className="w-3 h-3" /> Core Engine
            </span>
            <span className="hover:text-slate-400 cursor-help flex items-center gap-2 text-emerald-600">
              <Zap className="w-3 h-3 fill-emerald-600" /> Latency: 12ms
            </span>
          </div>
        </footer>

      </main>
    </div>
  );
}

export default App;
