import React, { useMemo } from 'react';
import { BarChart, Bar, Cell, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Legend } from 'recharts';
import { KPI, KPIGrid, Card, DataTable } from '../components/UI';
import { groupArr, fmt, fmtN, pct, COLORS } from '../utils/dataEngine';

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:8, padding:'10px 14px', fontSize:11 }}>
    <div style={{ color:'var(--accent)', fontWeight:700, marginBottom:5 }}>{label}</div>
    {payload.map((p,i) => <div key={i} style={{ color:p.color, marginBottom:2 }}>{p.name}: <b>{p.name?.toLowerCase().includes('rev')?fmt(p.value):p.value?.toLocaleString()}</b></div>)}
  </div>;
};

const cols = [
  { key:'name', label:'Name', bold:true },
  { key:'orders', label:'Orders', right:true },
  { key:'lines', label:'Lines', right:true },
  { key:'qty', label:'Qty', right:true },
  { key:'revenue', label:'Revenue', right:true, render:v=>fmt(v) },
  { key:'revShare', label:'Rev %', right:true, render:v=>`${v.toFixed(1)}%` },
  { key:'aov', label:'AOV', right:true, render:v=>fmt(v) },
];

export default function GeographicPage({ data }) {
  const byState  = useMemo(() => groupArr(data, 'state'), [data]);
  const byCity   = useMemo(() => groupArr(data, 'city'), [data]);

  // Normalize state names (data has mixed case)
  const stateNorm = useMemo(() => {
    const map = {};
    const totalRev = data.reduce((s,r) => s+(r.final_revenue||0), 0);
    data.forEach(r => {
      const k = (r.state||'Unknown').toUpperCase().trim();
      if (!map[k]) map[k] = { name:k, orders:new Set(), lines:new Set(), qty:0, revenue:0 };
      map[k].orders.add(r.vco_external_order_number);
      map[k].lines.add(r.unique_id);
      map[k].qty += r.qty||0;
      map[k].revenue += r.final_revenue||0;
    });
    return Object.values(map).map(r => ({
      ...r, orders:r.orders.size, lines:r.lines.size,
      aov: r.orders.size>0 ? r.revenue/r.orders.size : 0,
      revShare: totalRev>0 ? r.revenue/totalRev*100 : 0,
    })).sort((a,b)=>b.orders-a.orders);
  }, [data]);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
      <KPIGrid cols={Math.min(stateNorm.length, 5)}>
        {stateNorm.slice(0,5).map((s,i) => (
          <KPI key={s.name} icon="📍" label={s.name} value={s.orders.toLocaleString()} sub={`${fmt(s.revenue)} · ${pct(s.revShare)}`} color={COLORS[i]}/>
        ))}
      </KPIGrid>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <Card title="Top States by Orders" height={280}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stateNorm.slice(0,15)} layout="vertical" margin={{ left:4, right:50, top:0, bottom:0 }}>
              <XAxis type="number" tick={{ fill:'var(--text3)', fontSize:10 }} tickLine={false} axisLine={false}/>
              <YAxis type="category" dataKey="name" tick={{ fill:'var(--text2)', fontSize:10 }} width={110} tickLine={false} axisLine={false}/>
              <Tooltip content={<TT/>}/>
              <Bar dataKey="orders" name="Orders" radius={[0,3,3,0]}>
                {stateNorm.slice(0,15).map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Top States by Revenue" height={280}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stateNorm.sort((a,b)=>b.revenue-a.revenue).slice(0,15)} layout="vertical" margin={{ left:4, right:60, top:0, bottom:0 }}>
              <XAxis type="number" tick={{ fill:'var(--text3)', fontSize:10 }} tickLine={false} axisLine={false} tickFormatter={fmt}/>
              <YAxis type="category" dataKey="name" tick={{ fill:'var(--text2)', fontSize:10 }} width={110} tickLine={false} axisLine={false}/>
              <Tooltip content={<TT/>}/>
              <Bar dataKey="revenue" name="Revenue" radius={[0,3,3,0]}>
                {stateNorm.slice(0,15).map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <Card title="Top Cities by Orders" height={240}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byCity.slice(0,15)} layout="vertical" margin={{ left:4, right:40, top:0, bottom:0 }}>
              <XAxis type="number" tick={{ fill:'var(--text3)', fontSize:10 }} tickLine={false} axisLine={false}/>
              <YAxis type="category" dataKey="name" tick={{ fill:'var(--text2)', fontSize:10 }} width={80} tickLine={false} axisLine={false}/>
              <Tooltip content={<TT/>}/>
              <Bar dataKey="orders" name="Orders" radius={[0,3,3,0]}>
                {byCity.slice(0,15).map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Revenue Share — Top 10 States" height={240}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={stateNorm.sort((a,b)=>b.revenue-a.revenue).slice(0,10)} dataKey="revenue" nameKey="name" cx="42%" cy="50%" outerRadius={90} innerRadius={40} paddingAngle={2}>
                {stateNorm.slice(0,10).map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
              </Pie>
              <Tooltip content={<TT/>}/>
              <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" iconSize={7}
                formatter={v=><span style={{ color:'var(--text2)', fontSize:10 }}>{v}</span>}/>
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <DataTable title="State-wise Performance" data={stateNorm} columns={cols} filename="state_perf"/>
      <DataTable title="City-wise Performance (Top Cities)" data={byCity.slice(0,50)} columns={cols} filename="city_perf"/>
    </div>
  );
}
