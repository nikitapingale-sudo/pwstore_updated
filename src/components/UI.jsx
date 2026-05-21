import React, { useState } from 'react';
import { Download, ChevronUp, ChevronDown, ChevronsUpDown, TrendingUp, TrendingDown } from 'lucide-react';
import { downloadExcel } from '../utils/dataEngine';

/* ── KPI Grid: always equal-width cards in a CSS grid ─────────────────────── */
export function KPIGrid({ children, cols = 3 }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(${cols}, 1fr)`,
      gap: 12,
    }}>
      {children}
    </div>
  );
}

/* ── KPI Card ─────────────────────────────────────────────────────────────── */
export function KPI({ label, value, sub, color = '#4f46e5', icon, onClick, trend }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: '#fff',
        border: '1px solid var(--border)',
        borderRadius: 'var(--r2)',
        padding: '16px 18px',
        cursor: onClick ? 'pointer' : 'default',
        borderLeft: `4px solid ${color}`,
        boxShadow: hov ? 'var(--shadow2)' : 'var(--shadow)',
        transform: hov && onClick ? 'translateY(-2px)' : 'none',
        transition: 'all 0.18s ease',
      }}
    >
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
        <span style={{ fontSize:11, color:'var(--text2)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em', lineHeight:1.3 }}>{label}</span>
        {icon && <span style={{ fontSize:18, lineHeight:1 }}>{icon}</span>}
      </div>
      <div style={{ fontSize:26, fontWeight:800, color:'var(--text)', lineHeight:1, marginBottom:6, fontVariantNumeric:'tabular-nums' }}>{value}</div>
      {sub && <div style={{ fontSize:11, color:'var(--text3)' }}>{sub}</div>}
      {trend !== undefined && (
        <div style={{ display:'flex', alignItems:'center', gap:3, marginTop:8, fontSize:11, color: trend>=0 ? 'var(--green)' : 'var(--red)', fontWeight:600 }}>
          {trend >= 0 ? <TrendingUp size={12}/> : <TrendingDown size={12}/>}
          {trend >= 0 ? '+' : ''}{trend.toFixed(1)}%
        </div>
      )}
    </div>
  );
}

/* ── Section label ────────────────────────────────────────────────────────── */
export function SectionLabel({ children }) {
  return (
    <div style={{ fontSize:10, fontWeight:700, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'0.09em', marginBottom:10, paddingLeft:2 }}>
      {children}
    </div>
  );
}

/* ── Chart Card ──────────────────────────────────────────────────────────── */
export function Card({ title, subtitle, children, height=260, style={}, right }) {
  return (
    <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--r2)', padding:'16px 18px', boxShadow:'var(--shadow)', ...style }}>
      {(title||right) && (
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14, flexWrap:'wrap', gap:8 }}>
          <div>
            {title && <div style={{ fontWeight:700, fontSize:13, color:'var(--text)' }}>{title}</div>}
            {subtitle && <div style={{ fontSize:11, color:'var(--text3)', marginTop:2 }}>{subtitle}</div>}
          </div>
          {right}
        </div>
      )}
      <div style={{ height }}>{children}</div>
    </div>
  );
}

/* ── Funnel Bar ──────────────────────────────────────────────────────────── */
export function FunnelBar({ label, value, total, color, onClick }) {
  const p = total > 0 ? value / total * 100 : 0;
  return (
    <div onClick={onClick} style={{ marginBottom:9, cursor: onClick ? 'pointer' : 'default' }}>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4, fontSize:12 }}>
        <span style={{ color:'var(--text2)', fontWeight:500 }}>{label}</span>
        <span style={{ fontWeight:700, color:'var(--text)' }}>{value.toLocaleString()} <span style={{ color:'var(--text3)', fontWeight:400, fontSize:10 }}>· {p.toFixed(1)}%</span></span>
      </div>
      <div style={{ height:6, background:'var(--surface2)', borderRadius:3 }}>
        <div style={{ height:'100%', width:`${p}%`, background:color, borderRadius:3, transition:'width 0.5s' }}/>
      </div>
    </div>
  );
}

/* ── Tabs ────────────────────────────────────────────────────────────────── */
export function Tabs({ tabs, value, onChange }) {
  return (
    <div style={{ display:'flex', gap:0, background:'var(--surface2)', borderRadius:'var(--r)', padding:3, marginBottom:14, width:'fit-content' }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)} style={{
          padding:'5px 14px', borderRadius:6, fontSize:12, fontWeight:600,
          background: value===t.id ? '#fff' : 'transparent',
          color: value===t.id ? 'var(--accent)' : 'var(--text2)',
          boxShadow: value===t.id ? 'var(--shadow)' : 'none',
          transition:'all 0.15s',
        }}>{t.label}</button>
      ))}
    </div>
  );
}

/* ── Data Table ──────────────────────────────────────────────────────────── */
export function DataTable({ title, data, columns, filename='export', maxH=420 }) {
  const [sk, setSk] = useState(null);
  const [sd, setSd] = useState('desc');
  const [page, setPage] = useState(0);
  const PS = 15;

  const handleSort = k => { if (sk===k) setSd(d=>d==='asc'?'desc':'asc'); else { setSk(k); setSd('desc'); } setPage(0); };
  const sorted = sk ? [...data].sort((a,b) => {
    const v1=a[sk], v2=b[sk];
    const c = typeof v1==='number' ? v1-v2 : String(v1||'').localeCompare(String(v2||''));
    return sd==='asc' ? c : -c;
  }) : data;
  const totalP = Math.ceil(sorted.length / PS);
  const paged  = sorted.slice(page*PS, (page+1)*PS);

  const SI = ({ k }) => {
    if (sk!==k) return <ChevronsUpDown size={10} color="var(--text3)" style={{flexShrink:0}}/>;
    return sd==='asc' ? <ChevronUp size={10} color="var(--accent)" style={{flexShrink:0}}/> : <ChevronDown size={10} color="var(--accent)" style={{flexShrink:0}}/>;
  };

  return (
    <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--r2)', overflow:'hidden', boxShadow:'var(--shadow)' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 16px', borderBottom:'1px solid var(--border)', background:'var(--surface2)' }}>
        <div>
          <div style={{ fontWeight:700, fontSize:13, color:'var(--text)' }}>{title}</div>
          <div style={{ fontSize:10, color:'var(--text3)', marginTop:1 }}>{data.length.toLocaleString()} rows</div>
        </div>
        <button onClick={() => downloadExcel(data, filename)} style={{
          display:'flex', alignItems:'center', gap:5, padding:'6px 14px',
          background:'var(--accent)', borderRadius:6, color:'#fff', fontSize:11, fontWeight:700, boxShadow:'0 1px 3px rgba(79,70,229,.3)',
        }}>
          <Download size={12}/> Export
        </button>
      </div>

      <div style={{ overflowX:'auto', maxHeight:maxH, overflowY:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
          <thead style={{ position:'sticky', top:0, zIndex:1 }}>
            <tr style={{ background:'#f8f9fd' }}>
              {columns.map(c => (
                <th key={c.key} onClick={() => handleSort(c.key)} style={{
                  padding:'9px 12px', textAlign:c.right?'right':'left',
                  color:'var(--text2)', fontSize:10, fontWeight:700, textTransform:'uppercase',
                  letterSpacing:'0.07em', cursor:'pointer', whiteSpace:'nowrap',
                  borderBottom:'1px solid var(--border)', userSelect:'none',
                }}>
                  <div style={{ display:'inline-flex', alignItems:'center', gap:3 }}>{c.label}<SI k={c.key}/></div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((row,i) => (
              <tr key={i} style={{ borderBottom:'1px solid var(--border)' }}
                onMouseEnter={e => e.currentTarget.style.background='var(--surface2)'}
                onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                {columns.map(c => (
                  <td key={c.key} style={{
                    padding:'8px 12px', textAlign:c.right?'right':'left',
                    color:c.bold?'var(--text)':'var(--text2)', fontWeight:c.bold?600:400,
                    whiteSpace:c.wrap?'normal':'nowrap', maxWidth:c.maxW||'none',
                  }}>
                    {c.render ? c.render(row[c.key], row) : (typeof row[c.key]==='number' ? row[c.key].toLocaleString('en-IN',{maximumFractionDigits:2}) : (row[c.key]??'—'))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalP > 1 && (
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 16px', borderTop:'1px solid var(--border)', background:'var(--surface2)' }}>
          <span style={{ fontSize:11, color:'var(--text3)' }}>Page {page+1} of {totalP}</span>
          <div style={{ display:'flex', gap:4 }}>
            <button onClick={() => setPage(p=>Math.max(0,p-1))} disabled={page===0}
              style={{ padding:'4px 12px', borderRadius:5, background:'#fff', border:'1px solid var(--border)', color:page===0?'var(--text3)':'var(--text)', fontSize:11 }}>←</button>
            <button onClick={() => setPage(p=>Math.min(totalP-1,p+1))} disabled={page===totalP-1}
              style={{ padding:'4px 12px', borderRadius:5, background:'#fff', border:'1px solid var(--border)', color:page===totalP-1?'var(--text3)':'var(--text)', fontSize:11 }}>→</button>
          </div>
        </div>
      )}
    </div>
  );
}
