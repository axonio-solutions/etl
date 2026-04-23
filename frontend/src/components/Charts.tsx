import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, ComposedChart, Area, Line 
} from 'recharts';

interface ChartProps {
  data: any[];
}

// Custom Tooltip for premium look
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass p-4 rounded-2xl border border-white/10 shadow-2xl">
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{label}</p>
        <div className="space-y-1.5">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between gap-6">
              <span className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: entry.color }}></div>
                <span className="text-[11px] font-bold text-slate-300">{entry.name}</span>
              </span>
              <span className="text-[11px] font-black text-white">
                ${entry.value >= 1000 ? `${(entry.value / 1000).toFixed(1)}k` : entry.value.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export const SalesTrendChart: React.FC<ChartProps> = ({ data }) => {
  // 1. Sanitize Data Keys for Recharts stability
  const { chartData, partsMap } = useMemo(() => {
    const rawParts = Array.from(new Set(data.map(d => d.unified_part)));
    
    // Create mapping: "Spark Plug Kit" -> "spark_plug_kit"
    const pMap = rawParts.reduce((acc: any, part: string) => {
      acc[part] = part.toLowerCase().replace(/\s+/g, '_');
      return acc;
    }, {});

    const pivoted = data.reduce((acc: any, curr) => {
      const { month, unified_part, total_sales_usd } = curr;
      if (!acc[month]) {
        acc[month] = { month };
      }
      const sanitizedKey = pMap[unified_part];
      acc[month][sanitizedKey] = total_sales_usd;
      return acc;
    }, {});

    const sortedData = Object.values(pivoted).sort((a: any, b: any) => a.month.localeCompare(b.month));
    
    return { chartData: sortedData, partsMap: pMap };
  }, [data]);

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  if (data.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-white/2 rounded-[2rem] border border-dashed border-white/5 mx-4 mt-4">
        <p className="text-slate-600 font-bold uppercase tracking-widest text-[10px]">Awaiting Dataset Injection...</p>
      </div>
    );
  }

  return (
    <div className="glass-card p-8 rounded-[2rem] border border-white/5 flex flex-col h-[480px]">
      <div className="mb-8 group">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
          <h3 className="text-sm font-black text-white uppercase tracking-tighter">Segmented Revenue Performance</h3>
        </div>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">OLAP Group-By Dimension: Unified Part Catalog</p>
      </div>
      
      <div className="flex-grow">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
            <XAxis 
              dataKey="month" 
              stroke="#475569" 
              fontSize={9} 
              fontWeight="900"
              axisLine={false}
              tickLine={false}
              tickFormatter={(val) => val.split('-').slice(1).join('/')}
            />
            <YAxis 
              stroke="#475569" 
              fontSize={9} 
              fontWeight="900"
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => `$${value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}`}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff05' }} />
            <Legend 
              verticalAlign="top" 
              align="right" 
              wrapperStyle={{ paddingBottom: '30px', fontSize: '9px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em' }}
              iconType="circle"
              iconSize={6}
            />
            {Object.entries(partsMap).map(([original, sanitized], index) => (
              <Bar 
                key={sanitized as string} 
                dataKey={sanitized as string} 
                name={original}
                stackId="a" 
                fill={colors[index % colors.length]} 
                radius={index === Object.keys(partsMap).length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
                barSize={18}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const SalesMarketingROIChart: React.FC<ChartProps> = ({ data }) => {
  const monthlyAgg = useMemo(() => {
    const agg = data.reduce((acc: any, curr) => {
      const { month, total_sales_usd, total_marketing_spend_usd } = curr;
      if (!acc[month]) {
        acc[month] = { month, sales: 0, marketing: 0, roi: 0 };
      }
      acc[month].sales += total_sales_usd;
      acc[month].marketing += total_marketing_spend_usd;
      return acc;
    }, {});

    return Object.values(agg).sort((a: any, b: any) => a.month.localeCompare(b.month));
  }, [data]);

  if (data.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-white/2 rounded-[2rem] border border-dashed border-white/5 mx-4 mt-4">
        <p className="text-slate-600 font-bold uppercase tracking-widest text-[10px]">Awaiting Dataset Injection...</p>
      </div>
    );
  }

  return (
    <div className="glass-card p-8 rounded-[2rem] border border-white/5 flex flex-col h-[480px]">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <h3 className="text-sm font-black text-white uppercase tracking-tighter">Growth Efficiency Index</h3>
        </div>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Marketing Spend vs Revenue Overlay</p>
      </div>

      <div className="flex-grow">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={monthlyAgg} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
            <XAxis dataKey="month" stroke="#475569" fontSize={9} fontWeight="900" axisLine={false} tickLine={false} />
            <YAxis stroke="#475569" fontSize={9} fontWeight="900" axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: '30px', fontSize: '9px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em' }} iconType="circle" iconSize={6} />
            <Area type="monotone" dataKey="sales" name="Gross Revenue" fill="url(#colorSales)" stroke="#3b82f6" strokeWidth={0} />
            <Bar dataKey="marketing" name="Marketing spend" fill="#F43F5E" barSize={12} radius={[10, 10, 0, 0]} opacity={0.8} />
            <Line type="monotone" dataKey="marketing" name="Spend Trend" stroke="#F43F5E" strokeWidth={2} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
