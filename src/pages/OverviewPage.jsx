import React, { useMemo, useState } from 'react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { KPI, KPIGrid, Card, FunnelBar, SectionLabel, Tabs } from '../components/UI';
import { metrics, groupArr, groupByDate, fmt, fmtN, pct, STATUS_COLOR, COLORS } from '../utils/dataEngine';

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:8, padding:'10px 14px', fontSize:11, boxShadow:'var(--shadow2)' }}>
    <div style={{ color:'var(--accent)', fontWeight:700, marginBottom:5 }}>{label}</div>
    {payload.map((p,i) => <div key={i} style={{ color:p.color||'var(--text)', marginBottom:2 }}>{p.name}: <b>{p.name?.toLowerCase().includes('rev')?fmt(p.value):p.value?.toLocaleString()}</b></div>)}
  </div>;
};

export default function OverviewPage({ data }) {
  const [gran, setGran] = useState('day');
  const [drillStatus, setDrillStatus] = useState(null);

  const m       = useMemo(() => metrics(data), [data]);
  const trend   = useMemo(() => groupByDate(data, gran), [data, gran]);
  const byStatus= useMemo(() => groupArr(data, 'order_status_group'), [data]);
  const byChan  = useMemo(() => groupArr(data, 'vco_channel_name'), [data]);
  const byPay   = useMemo(() => groupArr(data, 'payment_sources'), [data]);

  // Drill — filter data by clicked status
  const drilledData  = useMemo(() => drillStatus ? data.filter(r=>r.order_status_group===drillStatus) : data, [data, drillStatus]);
  const drillMetrics = useMemo(() => metrics(drilledData), [drilledData]);
  const drillTrend   = useMemo(() => groupByDate(drilledData, gran), [drilledData, gran]);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
      {/* ── Core KPIs: 3+3 ── */}
      <div>
        <SectionLabel>Core Metrics</SectionLabel>
        <KPIGrid cols={3}>
          <KPI icon="🗂️" label="Total Orders"     value={m.orders.toLocaleString()}    sub={`${m.lines.toLocaleString()} order lines`} color="#4f46e5"/>
          <KPI icon="💰" label="Gross Revenue"    value={fmt(m.rev)}                   sub={`AOV ${fmt(m.aov)}`}                       color="#059669"/>
          <KPI icon="📦" label="Units Sold"       value={m.qty.toLocaleString()}       sub={`${m.aul.toFixed(1)} units / order`}       color="#2563eb"/>
          <KPI icon="🏷️" label="Discount Given"   value={fmt(m.discount)}              sub={`${pct(m.discPct)} of MRP`}               color="#d97706"/>
          <KPI icon="💲" label="ASP / Unit"       value={fmt(m.asp)}                   sub="Avg selling price"                         color="#0891b2"/>
          <KPI icon="🚚" label="Delivery Charges" value={fmt(m.delCharges)}            sub="Shipping collected"                        color="#7c3aed"/>
        </KPIGrid>
      </div>

      {/* ── Fulfilment KPIs: 3+3 ── */}
      <div>
        <SectionLabel>Fulfilment Health</SectionLabel>
        <KPIGrid cols={3}>
          <KPI icon="✅" label="Delivery Rate"  value={pct(m.delivRate)}                     sub={`${m.delivered.toLocaleString()} delivered`} color="#059669"/>
          <KPI icon="🔁" label="RTO Rate"       value={pct(m.rtoRate)}                       sub={`${m.rto.toLocaleString()} RTOs`}            color="#dc2626"/>
          <KPI icon="❌" label="Cancel Rate"    value={pct(m.cancelRate)}                    sub={`${m.cancelled.toLocaleString()} cancelled`} color="#dc2626"/>
          <KPI icon="🚚" label="In Transit"     value={m.inTransit.toLocaleString()}         sub={pct(m.inTransit/m.orders*100)+' of orders'}  color="#2563eb"/>
          <KPI icon="📥" label="Received"       value={m.received.toLocaleString()}           sub="Pending processing"                          color="#d97706"/>
          <KPI icon="📤" label="Shipped"        value={m.shipped.toLocaleString()}            sub={pct(m.shippedRate)}                          color="#0891b2"/>
        </KPIGrid>
      </div>

      {/* ── Trend + Funnel ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:16 }}>
        <Card title={`${drillStatus ? `📌 Drill: ${drillStatus}` : '📈 Trend'}`}
          subtitle={drillStatus ? `Click funnel bar to change · Click again to reset` : 'Orders & qty over time'}
          height={240}
          right={
            <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
              {drillStatus && <button onClick={()=>setDrillStatus(null)} style={{ padding:'3px 10px', borderRadius:5, fontSize:10, fontWeight:700, background:'var(--red-bg)', color:'var(--red)', border:'1px solid #fca5a5' }}>✕ Clear</button>}
              {['day','week','month'].map(g=>(
                <button key={g} onClick={()=>setGran(g)} style={{ padding:'3px 10px', borderRadius:5, fontSize:10, fontWeight:700, background:gran===g?'var(--accent)':'var(--surface2)', color:gran===g?'#fff':'var(--text2)', border:'1px solid var(--border)' }}>{g.charAt(0).toUpperCase()+g.slice(1)}</button>
              ))}
            </div>
          }>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={drillTrend} margin={{ top:4, right:8, bottom:0, left:0 }}>
              <defs>
                <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/><stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="gb" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.2}/><stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
              <XAxis dataKey="date" tick={{ fill:'var(--text3)', fontSize:10 }} tickLine={false} axisLine={false}/>
              <YAxis tick={{ fill:'var(--text3)', fontSize:10 }} tickLine={false} axisLine={false} width={35}/>
              <Tooltip content={<TT/>}/>
              <Area type="monotone" dataKey="orders" name="Orders" stroke="#4f46e5" strokeWidth={2} fill="url(#ga)" dot={false}/>
              <Area type="monotone" dataKey="qty"    name="Qty"    stroke="#059669" strokeWidth={2} fill="url(#gb)" dot={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card title="🚦 Status Funnel" subtitle="Click to drill into status" height={240}>
          <div style={{ paddingTop:6 }}>
            {byStatus.map(s => (
              <FunnelBar key={s.name} label={s.name} value={s.orders} total={m.orders}
                color={STATUS_COLOR[s.name]||'var(--accent)'}
                onClick={()=>setDrillStatus(drillStatus===s.name ? null : s.name)}/>
            ))}
          </div>
        </Card>
      </div>

      {/* ── Monthly + Status Pie ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <Card title="📅 Monthly Revenue" height={200}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={groupByDate(data,'month')} margin={{ top:4, right:8, bottom:0, left:8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
              <XAxis dataKey="date" tick={{ fill:'var(--text3)', fontSize:10 }} tickLine={false} axisLine={false}/>
              <YAxis tick={{ fill:'var(--text3)', fontSize:10 }} tickLine={false} axisLine={false} width={80} tickFormatter={fmt}/>
              <Tooltip content={<TT/>}/>
              <Bar dataKey="revenue" name="Revenue" fill="#4f46e5" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card title="🔵 Order Status Split" height={200}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={byStatus} dataKey="orders" nameKey="name" cx="40%" cy="50%" outerRadius={78} innerRadius={36} paddingAngle={2}>
                {byStatus.map((s,i) => <Cell key={i} fill={STATUS_COLOR[s.name]||COLORS[i]}/>)}
              </Pie>
              <Tooltip content={<TT/>}/>
              <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" iconSize={8}
                formatter={v=><span style={{ color:'var(--text2)', fontSize:11 }}>{v}</span>}/>
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* ── Channel + Payment ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <Card title="📡 Orders by Channel" height={190}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byChan.slice(0,8)} layout="vertical" margin={{ left:4, right:40, top:0, bottom:0 }}>
              <XAxis type="number" tick={{ fill:'var(--text3)', fontSize:10 }} tickLine={false} axisLine={false}/>
              <YAxis type="category" dataKey="name" tick={{ fill:'var(--text2)', fontSize:10 }} width={85} tickLine={false} axisLine={false}/>
              <Tooltip content={<TT/>}/>
              <Bar dataKey="orders" name="Orders" radius={[0,3,3,0]}>
                {byChan.slice(0,8).map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card title="💳 Orders by Payment" height={190}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={byPay} dataKey="orders" nameKey="name" cx="42%" cy="50%" outerRadius={78} innerRadius={32} paddingAngle={2}>
                {byPay.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
              </Pie>
              <Tooltip content={<TT/>}/>
              <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" iconSize={8}
                formatter={v=><span style={{ color:'var(--text2)', fontSize:11 }}>{v}</span>}/>
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}
