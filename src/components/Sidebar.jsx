import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

const PAGES = [
  { id:'overview',   emoji:'📊', label:'Overview' },
  { id:'revenue',    emoji:'💰', label:'Revenue' },
  { id:'fulfilment', emoji:'🚚', label:'Fulfilment' },
  { id:'channels',   emoji:'📡', label:'Channels' },
  { id:'products',   emoji:'📚', label:'Products' },
  { id:'sku',        emoji:'🏷️', label:'SKU' },
  { id:'geographic', emoji:'🗺️', label:'Geographic' },
  { id:'pendency',   emoji:'⏳', label:'Pendency' },
  { id:'operations', emoji:'⚙️', label:'Operations' },
  { id:'rawdata',    emoji:'📋', label:'Raw Data' },
];

/* Desktop: collapsible side nav. Mobile: hamburger drawer */
export default function Sidebar({ page, setPage }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const NavItem = ({ p, closeMobile }) => {
    const active = page === p.id;
    return (
      <button
        onClick={() => { setPage(p.id); if (closeMobile) closeMobile(); }}
        style={{
          display:'flex', alignItems:'center', gap:10, width:'100%',
          padding: collapsed ? '10px 0' : '9px 16px',
          justifyContent: collapsed ? 'center' : 'flex-start',
          background: active ? 'rgba(79,70,229,.09)' : 'transparent',
          color: active ? 'var(--accent)' : 'var(--text2)',
          borderLeft: `3px solid ${active?'var(--accent)':'transparent'}`,
          fontSize:13, fontWeight: active?700:400,
          transition:'all 0.15s',
        }}
        onMouseEnter={e=>{ if(!active){ e.currentTarget.style.background='rgba(79,70,229,.05)'; e.currentTarget.style.color='var(--text)'; } }}
        onMouseLeave={e=>{ if(!active){ e.currentTarget.style.background='transparent'; e.currentTarget.style.color='var(--text2)'; } }}
      >
        <span style={{ fontSize:16, flexShrink:0 }}>{p.emoji}</span>
        {!collapsed && <span style={{ whiteSpace:'nowrap' }}>{p.label}</span>}
      </button>
    );
  };

  return (
    <>
      {/* ── Desktop sidebar ── */}
      <div style={{
        width: collapsed ? 52 : 200, background:'#fff', borderRight:'1px solid var(--border)',
        display:'flex', flexDirection:'column', flexShrink:0, transition:'width 0.22s',
        boxShadow:'var(--shadow)',
      }} className="desktop-sidebar">

        {/* Logo row */}
        <div style={{ padding: collapsed ? '16px 0' : '16px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', gap:8, justifyContent: collapsed?'center':'flex-start', overflow:'hidden' }}>
          <span style={{ fontSize:22, flexShrink:0 }}>📦</span>
          {!collapsed && (
            <div style={{ overflow:'hidden' }}>
              <div style={{ fontWeight:800, fontSize:13, color:'var(--accent)', lineHeight:1.1, whiteSpace:'nowrap' }}>PW Orders</div>
              <div style={{ fontWeight:500, fontSize:10, color:'var(--text3)', lineHeight:1.1 }}>Intelligence Hub</div>
            </div>
          )}
        </div>

        <nav style={{ flex:1, overflowY:'auto', overflowX:'hidden', padding:'8px 0' }}>
          {PAGES.map(p => <NavItem key={p.id} p={p}/>)}
        </nav>

        {/* Collapse toggle */}
        <button onClick={() => setCollapsed(c=>!c)} style={{
          padding:'10px', borderTop:'1px solid var(--border)', display:'flex', alignItems:'center',
          justifyContent:'center', color:'var(--text3)', background:'transparent', fontSize:11, gap:6,
        }}
          onMouseEnter={e=>e.currentTarget.style.color='var(--accent)'}
          onMouseLeave={e=>e.currentTarget.style.color='var(--text3)'}>
          <Menu size={16}/>
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>

      {/* ── Mobile hamburger button (shown in header via CSS) ── */}
      <button
        id="mob-menu-btn"
        onClick={() => setMobileOpen(true)}
        style={{
          display:'none', alignItems:'center', justifyContent:'center',
          width:36, height:36, borderRadius:'var(--r)', background:'var(--surface2)',
          border:'1px solid var(--border)', color:'var(--text)',
        }}>
        <Menu size={18}/>
      </button>

      {/* ── Mobile drawer overlay ── */}
      {mobileOpen && (
        <div style={{ position:'fixed', inset:0, zIndex:9000, display:'flex' }}>
          <div onClick={() => setMobileOpen(false)} style={{ position:'absolute', inset:0, background:'rgba(0,0,0,.35)' }}/>
          <div style={{ position:'relative', width:220, background:'#fff', height:'100%', boxShadow:'var(--shadow2)', display:'flex', flexDirection:'column' }}>
            <div style={{ padding:'16px', borderBottom:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <div style={{ fontWeight:800, fontSize:14, color:'var(--accent)' }}>📦 PW Orders</div>
              <button onClick={() => setMobileOpen(false)} style={{ background:'transparent', color:'var(--text2)' }}><X size={18}/></button>
            </div>
            <nav style={{ flex:1, overflowY:'auto', padding:'8px 0' }}>
              {PAGES.map(p => <NavItem key={p.id} p={p} closeMobile={() => setMobileOpen(false)}/>)}
            </nav>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-sidebar { display: none !important; }
          #mob-menu-btn { display: flex !important; }
        }
      `}</style>
    </>
  );
}
