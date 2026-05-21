import React, { useState, useMemo, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import FilterBar from './components/FilterPanel';
import OverviewPage from './pages/OverviewPage';
import RevenuePage from './pages/RevenuePage';
import FulfilmentPage from './pages/FulfilmentPage';
import ChannelsPage from './pages/ChannelsPage';
import ProductsPage from './pages/ProductsPage';
import SKUPage from './pages/SKUPage';
import GeographicPage from './pages/GeographicPage';
import PendencyPage from './pages/PendencyPage';
import OperationsPage from './pages/OperationsPage';
import RawDataPage from './pages/RawDataPage';
import { applyFilters, DATA } from './utils/dataEngine';

const DEFAULT_FILTERS = {
  dateFrom:'', dateTo:'',
  channels:[], warehouses:[], states:[], payments:[],
  oms:[], orderTypes:[], purchaseLevels:[], categories:[],
  statuses:[], finCats:[], orderCats:[], couriers:[],
};

const PAGE_LABELS = {
  overview:'📊 Overview', revenue:'💰 Revenue', fulfilment:'🚚 Fulfilment',
  channels:'📡 Channels', products:'📚 Products', sku:'🏷️ SKU',
  geographic:'🗺️ Geographic', pendency:'⏳ Pendency',
  operations:'⚙️ Operations', rawdata:'📋 Raw Data',
};

const TOTAL = new Set(DATA.map(r => r.vco_external_order_number)).size;

export default function App() {
  const [page, setPage] = useState('overview');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [countdown, setCountdown] = useState(3600);

  useEffect(() => {
    const t = setInterval(() => setCountdown(c => c <= 0 ? 3600 : c - 1), 1000);
    return () => clearInterval(t);
  }, []);

  const filteredData = useMemo(() => applyFilters(filters), [filters]);
  const filtOrders = useMemo(() => new Set(filteredData.map(r => r.vco_external_order_number)).size, [filteredData]);

  const mm = Math.floor(countdown/60), ss = countdown%60;

  const renderPage = () => {
    const p = { data: filteredData };
    switch(page) {
      case 'revenue':    return <RevenuePage    {...p}/>;
      case 'fulfilment': return <FulfilmentPage {...p}/>;
      case 'channels':   return <ChannelsPage   {...p}/>;
      case 'products':   return <ProductsPage   {...p}/>;
      case 'sku':        return <SKUPage        {...p}/>;
      case 'geographic': return <GeographicPage {...p}/>;
      case 'pendency':   return <PendencyPage   {...p}/>;
      case 'operations': return <OperationsPage {...p}/>;
      case 'rawdata':    return <RawDataPage    {...p}/>;
      default:           return <OverviewPage   {...p}/>;
    }
  };

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden', background:'var(--bg)' }}>
      <Sidebar page={page} setPage={setPage}/>

      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', minWidth:0 }}>
        {/* ── Top header ── */}
        <div style={{
          background:'#fff', borderBottom:'1px solid var(--border)',
          padding:'10px 18px', display:'flex', alignItems:'center',
          gap:12, flexShrink:0, boxShadow:'var(--shadow)',
        }}>
          {/* Mobile hamburger (Sidebar renders the actual button, but we need space for it) */}
          <div id="mob-menu-placeholder" style={{ display:'none' }}>
            <div id="mob-menu-btn"/>
          </div>

          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontWeight:800, fontSize:16, color:'var(--text)' }}>{PAGE_LABELS[page]}</div>
            <div style={{ fontSize:11, color:'var(--text3)', marginTop:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              <b style={{ color:'var(--accent)' }}>{filtOrders.toLocaleString()}</b> of {TOTAL.toLocaleString()} orders
              &nbsp;·&nbsp;<span style={{ fontStyle:'italic' }}>mv_pw_order_master</span>
            </div>
          </div>

          {/* Countdown */}
          <div style={{ textAlign:'right', flexShrink:0 }}>
            <div style={{ fontSize:9, color:'var(--text3)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em' }}>Auto-refresh</div>
            <div style={{ fontSize:15, fontWeight:800, color:'var(--accent)', fontVariantNumeric:'tabular-nums' }}>
              {String(mm).padStart(2,'0')}:{String(ss).padStart(2,'0')}
            </div>
          </div>

          {/* Avatar */}
          <div style={{ width:36, height:36, borderRadius:'50%', background:'var(--accent)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:13, color:'#fff', flexShrink:0 }}>PW</div>
        </div>

        {/* ── Filter bar ── */}
        <FilterBar
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(DEFAULT_FILTERS)}
          totalRows={DATA.length}
          filteredRows={filteredData.length}
        />

        {/* ── Page content ── */}
        <div style={{ flex:1, overflowY:'auto', padding:'18px 20px' }}>
          {renderPage()}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          #mob-menu-placeholder { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
