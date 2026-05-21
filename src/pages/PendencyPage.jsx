import React, { useMemo } from 'react';
import { BarChart, Bar, Cell, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { KPI, KPIGrid, Card, DataTable, FunnelBar } from '../components/UI';
import { pendencyData, groupArr, fmt, fmtN, pct, COLORS, STATUS_COLOR } from '../utils/dataEngine';

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:8, padding:'10px 14px', fontSize:11 }}>
    <div style={{ color:'var(--yellow)', fontWeight:700, marginBottom:5 }}>{label} days</div>
    {payload.map((p,i) => <div key={i} style={{ color:p.color, marginBottom:2 }}>{p.name}: <b>{p.value?.toLocaleString()}</b></div>)}
  </div>;
};

export default function PendencyPage({ data }) {
  const pending = useMemo(() => pendencyData(data), [data]);

  const agingBuckets = useMemo(() => {
    const buckets = { '0-3 days':0, '4-7 days':0, '8-15 days':0, '16-30 days':0, '30+ days':0 };
    pending.forEach(r => {
      const d = r.pendencyDays;
      if (d <= 3) buckets['0-3 days']++;
      else if (d <= 7) buckets['4-7 days']++;
      else if (d <= 15) buckets['8-15 days']++;
      else if (d <= 30) buckets['16-30 days']++;
      else buckets['30+ days']++;
    });
    return Object.entries(buckets).map(([name, count]) => ({ name, count }));
  }, [pending]);

  const byStatus = useMemo(() => groupArr(pending, 'order_status_group'), [pending]);
  const byChannel = useMemo(() => groupArr(pending, 'vco_channel_name'), [pending]);
  const byCat = useMemo(() => groupArr(pending, 'parent_name'), [pending]);

  const over7 = pending.filter(r => r.pendencyDays > 7).length;
  const over15 = pending.filter(r => r.pendencyDays > 15).length;
  const avgPend = pending.length > 0 ? pending.reduce((s,r)=>s+r.pendencyDays,0)/pending.length : 0;

  const pendTable = pending.map(r => ({
    order_date: r.order_date,
    vco_external_order_number: r.vco_external_order_number,
    unique_id: r.unique_id,
    vco_customer_name: r.vco_customer_name,
    vco_channel_name: r.vco_channel_name,
    parent_name: r.parent_name,
    product_name: r.product_name,
    order_status_group: r.order_status_group,
    item_status_group: r.item_status_group,
    final_order_status: r.final_order_status,
    qty: r.qty,
    final_revenue: r.final_revenue,
    pendencyDays: r.pendencyDays,
    city: r.city,
    state: r.state,
    warehouse: r.warehouse,
    delivery_partner: r.delivery_partner,
  }));

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
      <KPIGrid cols={3}>
        <KPI icon="⏳" label="Pending Orders"  value={pending.length.toLocaleString()} sub="Received/Packed/Shipped" color="#d97706"/>
        <KPI icon="📅" label="Avg Pendency"    value={`${avgPend.toFixed(1)} days`}    sub="Average days open"      color="#ea580c"/>
        <KPI icon="⚠️" label=">7 Days"         value={over7.toLocaleString()}           sub={pct(over7/pending.length*100)+' of pending'} color="#dc2626"/>
        <KPI icon="🚨" label=">15 Days"        value={over15.toLocaleString()}          sub="Critical aging"          color="#dc2626"/>
        <KPI icon="💰" label="Pending Revenue" value={fmt(pending.reduce((s,r)=>s+(r.final_revenue||0),0))} sub="Stuck in pipeline" color="#7c3aed"/>
        <KPI icon="📦" label="Pending Qty"     value={pending.reduce((s,r)=>s+(r.qty||0),0).toLocaleString()} sub="Units in transit" color="#2563eb"/>
      </KPIGrid>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:16 }}>
        <Card title="Pendency Aging Distribution" height={220}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={agingBuckets} margin={{ top:4, right:8, bottom:0, left:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
              <XAxis dataKey="name" tick={{ fill:'var(--text3)', fontSize:11 }} tickLine={false} axisLine={false}/>
              <YAxis tick={{ fill:'var(--text3)', fontSize:10 }} tickLine={false} axisLine={false} width={30}/>
              <Tooltip content={<TT/>}/>
              <Bar dataKey="count" name="Orders" radius={[3,3,0,0]}>
                {agingBuckets.map((_,i)=><Cell key={i} fill={['var(--green)','var(--blue)','var(--yellow)','var(--orange)','var(--red)'][i]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Pending by Status" height={220}>
          <div style={{ paddingTop:8 }}>
            {byStatus.map(s => (
              <FunnelBar key={s.name} label={s.name} value={s.orders} total={pending.length} color={STATUS_COLOR[s.name]||'var(--accent)'}/>
            ))}
          </div>
        </Card>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <Card title="Pending by Channel" height={180}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byChannel} layout="vertical" margin={{ left:4, right:30, top:0, bottom:0 }}>
              <XAxis type="number" tick={{ fill:'var(--text3)', fontSize:10 }} tickLine={false} axisLine={false}/>
              <YAxis type="category" dataKey="name" tick={{ fill:'var(--text2)', fontSize:10 }} width={80} tickLine={false} axisLine={false}/>
              <Tooltip content={<TT/>}/>
              <Bar dataKey="orders" name="Pending Orders" radius={[0,3,3,0]}>
                {byChannel.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Pending by Category" height={180}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byCat.slice(0,8)} layout="vertical" margin={{ left:4, right:30, top:0, bottom:0 }}>
              <XAxis type="number" tick={{ fill:'var(--text3)', fontSize:10 }} tickLine={false} axisLine={false}/>
              <YAxis type="category" dataKey="name" tick={{ fill:'var(--text2)', fontSize:10 }} width={100} tickLine={false} axisLine={false}/>
              <Tooltip content={<TT/>}/>
              <Bar dataKey="orders" name="Pending Orders" radius={[0,3,3,0]}>
                {byCat.slice(0,8).map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <DataTable
        title="Pending Order Details"
        data={pendTable.sort((a,b)=>b.pendencyDays-a.pendencyDays)}
        columns={[
          { key:'vco_external_order_number', label:'Order No', bold:true },
          { key:'order_date', label:'Order Date' },
          { key:'pendencyDays', label:'Days Pending', right:true, render:v=><span style={{ color: v>15?'var(--red)':v>7?'var(--orange)':'var(--text)', fontWeight:700 }}>{v}d</span> },
          { key:'order_status_group', label:'Status' },
          { key:'vco_channel_name', label:'Channel' },
          { key:'parent_name', label:'Category' },
          { key:'product_name', label:'Product' },
          { key:'qty', label:'Qty', right:true },
          { key:'final_revenue', label:'Revenue', right:true, render:v=>fmt(v) },
          { key:'city', label:'City' },
          { key:'state', label:'State' },
          { key:'warehouse', label:'Warehouse' },
        ]}
        filename="pending_orders"
        maxH={500}
      />
    </div>
  );
}
