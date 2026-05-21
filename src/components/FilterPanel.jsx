import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, X, Search, Check, SlidersHorizontal } from 'lucide-react';
import { FILTER_OPTIONS } from '../utils/dataEngine';

/* ─────────────────────────────────────────────────────────────────────────────
   MultiDropdown
   - Fixed min-width so label is always readable
   - Clear label prop shown as "All <label>" placeholder
   - Shows count badge when filters are active
   - Dropdown opens below with proper z-index
───────────────────────────────────────────────────────────────────────────── */
function MultiDropdown({ label, icon, options, value, onChange, minW = 140 }) {
  const [open, setOpen]   = useState(false);
  const [q,    setQ]      = useState('');
  const ref               = useRef(null);

  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) { setOpen(false); setQ(''); } };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const filtered  = options.filter(o => String(o).toLowerCase().includes(q.toLowerCase()));
  const allSel    = filtered.length > 0 && filtered.every(o => value.includes(o));
  const toggle    = opt => value.includes(opt) ? onChange(value.filter(v => v !== opt)) : onChange([...value, opt]);
  const toggleAll = () => allSel
    ? onChange(value.filter(v => !filtered.includes(v)))
    : onChange([...new Set([...value, ...filtered])]);

  const hasValue  = value.length > 0;
  const btnLabel  = !hasValue ? `All ${label}` : value.length === 1 ? value[0] : `${value.length} selected`;

  return (
    <div ref={ref} style={{ position: 'relative', minWidth: minW, flexShrink: 0 }}>

      {/* ── Trigger button ── */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6,
          padding: '6px 10px',
          background: hasValue ? '#eef2ff' : '#fff',
          border: `1px solid ${open ? '#4f46e5' : hasValue ? '#a5b4fc' : '#e2e6f0'}`,
          borderRadius: 7,
          fontSize: 12, fontWeight: hasValue ? 600 : 400,
          color: hasValue ? '#4f46e5' : '#4b5563',
          boxShadow: open ? '0 0 0 3px rgba(79,70,229,.12)' : '0 1px 2px rgba(0,0,0,.05)',
          cursor: 'pointer', transition: 'all 0.15s', whiteSpace: 'nowrap',
        }}>

        {/* Label group */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0, overflow: 'hidden' }}>
          {icon && <span style={{ fontSize: 13, flexShrink: 0 }}>{icon}</span>}
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {btnLabel}
          </span>
          {hasValue && (
            <span style={{
              background: '#4f46e5', color: '#fff', borderRadius: 10,
              fontSize: 9, fontWeight: 700, padding: '1px 5px', flexShrink: 0,
            }}>{value.length}</span>
          )}
        </div>

        {/* Right icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 3, flexShrink: 0 }}>
          {hasValue && (
            <span
              onClick={e => { e.stopPropagation(); onChange([]); }}
              style={{ display: 'flex', alignItems: 'center', color: '#9ca3af', cursor: 'pointer', padding: '1px' }}
              title="Clear">
              <X size={11} />
            </span>
          )}
          <ChevronDown size={13} color={open ? '#4f46e5' : '#9ca3af'}
            style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.18s', flexShrink: 0 }} />
        </div>
      </button>

      {/* ── Dropdown panel ── */}
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 5px)', left: 0, zIndex: 10000,
          background: '#fff',
          border: '1px solid #e2e6f0',
          borderRadius: 10,
          boxShadow: '0 8px 24px rgba(0,0,0,.12), 0 2px 6px rgba(0,0,0,.06)',
          minWidth: Math.max(minW, 200), maxWidth: 300, width: 'max-content',
          overflow: 'hidden',
        }}>

          {/* Header with label */}
          <div style={{
            padding: '8px 12px 6px',
            borderBottom: '1px solid #f0f2f8',
            background: '#f8f9fd',
          }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>
              {icon} {label}
            </div>
            {/* Search */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, background: '#fff', border: '1px solid #e2e6f0', borderRadius: 6, padding: '5px 9px' }}>
              <Search size={12} color="#9ca3af" style={{ flexShrink: 0 }} />
              <input
                autoFocus
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder={`Search ${label.toLowerCase()}...`}
                style={{ border: 'none', fontSize: 12, color: '#111827', width: '100%', background: 'transparent', outline: 'none' }}
              />
              {q && <X size={11} color="#9ca3af" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setQ('')} />}
            </div>
          </div>

          {/* Select All row */}
          <div
            onClick={toggleAll}
            style={{
              padding: '7px 12px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 8,
              borderBottom: '1px solid #f0f2f8',
              fontSize: 11, color: '#4f46e5', fontWeight: 600,
              background: '#f8f9fd',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#eef2ff'}
            onMouseLeave={e => e.currentTarget.style.background = '#f8f9fd'}>
            <div style={{
              width: 15, height: 15,
              border: `1.5px solid ${allSel ? '#4f46e5' : '#c9d0e3'}`,
              borderRadius: 3, background: allSel ? '#4f46e5' : '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              {allSel && <Check size={9} color="#fff" />}
            </div>
            Select all ({filtered.length})
          </div>

          {/* Options list */}
          <div style={{ maxHeight: 220, overflowY: 'auto' }}>
            {filtered.length === 0
              ? <div style={{ padding: '12px', color: '#9ca3af', fontSize: 12, textAlign: 'center' }}>No matches</div>
              : filtered.map(opt => {
                const sel = value.includes(opt);
                return (
                  <div
                    key={opt}
                    onClick={() => toggle(opt)}
                    style={{
                      padding: '7px 12px', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: 8,
                      fontSize: 12, color: sel ? '#4f46e5' : '#374151',
                      background: sel ? '#f5f3ff' : 'transparent',
                      transition: 'background 0.1s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = sel ? '#eef2ff' : '#f8f9fd'}
                    onMouseLeave={e => e.currentTarget.style.background = sel ? '#f5f3ff' : 'transparent'}>
                    <div style={{
                      width: 15, height: 15,
                      border: `1.5px solid ${sel ? '#4f46e5' : '#c9d0e3'}`,
                      borderRadius: 3, background: sel ? '#4f46e5' : '#fff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                      {sel && <Check size={9} color="#fff" />}
                    </div>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{opt}</span>
                  </div>
                );
              })
            }
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   FilterBar  — two-row layout
   Row 1: Date range + quick picks + active count badge + Reset
   Row 2: All dropdown filters in a uniform grid
───────────────────────────────────────────────────────────────────────────── */
const STATUS_OPTS = ['Cancelled', 'Delivered', 'Packed', 'Received', 'Return/Refund', 'RTO/Lost', 'Shipped'];

export default function FilterBar({ filters, onChange, onReset, totalRows, filteredRows }) {
  const set = (k, v) => onChange({ ...filters, [k]: v });

  const activeFilters = [
    filters.dateFrom || filters.dateTo ? 1 : 0,
    ...Object.entries(filters)
      .filter(([k]) => !['dateFrom', 'dateTo'].includes(k))
      .map(([, v]) => (v?.length > 0 ? 1 : 0)),
  ].reduce((a, b) => a + b, 0);

  return (
    <div style={{
      background: '#fff',
      borderBottom: '1px solid #e2e6f0',
      boxShadow: '0 1px 4px rgba(0,0,0,.06)',
      flexShrink: 0,
    }}>

      {/* ── Row 1: Date + meta ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap',
        padding: '8px 16px 0',
      }}>

        {/* Filters icon + label */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#6366f1', flexShrink: 0 }}>
          <SlidersHorizontal size={14} />
          <span style={{ fontSize: 11, fontWeight: 700, color: '#4b5563', letterSpacing: '0.04em' }}>FILTERS</span>
          {activeFilters > 0 && (
            <span style={{
              background: '#4f46e5', color: '#fff', borderRadius: 10,
              fontSize: 10, fontWeight: 700, padding: '1px 7px',
            }}>{activeFilters} active</span>
          )}
        </div>

        <div style={{ width: 1, height: 20, background: '#e2e6f0' }} />

        {/* Date label */}
        <span style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', flexShrink: 0 }}>Order Date</span>

        {/* From date */}
        <input
          type="date"
          value={filters.dateFrom || ''}
          onChange={e => set('dateFrom', e.target.value)}
          style={{
            padding: '5px 8px', border: '1px solid #e2e6f0', borderRadius: 7,
            fontSize: 11, color: '#111827', background: '#fff',
            width: 130, flexShrink: 0, outline: 'none',
          }}
        />
        <span style={{ color: '#9ca3af', fontSize: 12, flexShrink: 0 }}>to</span>
        {/* To date */}
        <input
          type="date"
          value={filters.dateTo || ''}
          onChange={e => set('dateTo', e.target.value)}
          style={{
            padding: '5px 8px', border: '1px solid #e2e6f0', borderRadius: 7,
            fontSize: 11, color: '#111827', background: '#fff',
            width: 130, flexShrink: 0, outline: 'none',
          }}
        />

        {/* Quick date chips */}
        {[['7D', 7], ['30D', 30], ['90D', 90], ['All', 0]].map(([lbl, days]) => {
          const TODAY = '2026-05-09';
          const isActive = days === 0
            ? !filters.dateFrom && !filters.dateTo
            : filters.dateFrom === new Date(new Date(TODAY) - days * 86400000).toISOString().split('T')[0];
          return (
            <button
              key={lbl}
              onClick={() => {
                if (days === 0) { onChange({ ...filters, dateFrom: '', dateTo: '' }); return; }
                const from = new Date(new Date(TODAY) - days * 86400000).toISOString().split('T')[0];
                onChange({ ...filters, dateFrom: from, dateTo: TODAY });
              }}
              style={{
                padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: 'pointer',
                background: isActive ? '#4f46e5' : '#f4f6fb',
                color: isActive ? '#fff' : '#6b7280',
                border: `1px solid ${isActive ? '#4f46e5' : '#e2e6f0'}`,
                flexShrink: 0, transition: 'all 0.15s',
              }}>
              {lbl}
            </button>
          );
        })}

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Reset button */}
        {activeFilters > 0 && (
          <button
            onClick={onReset}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              padding: '5px 12px', borderRadius: 7, cursor: 'pointer',
              background: '#fef2f2', color: '#dc2626',
              border: '1px solid #fca5a5', fontSize: 11, fontWeight: 700, flexShrink: 0,
            }}>
            <X size={11} /> Reset all
          </button>
        )}

        {/* Row count */}
        <div style={{ fontSize: 11, color: '#9ca3af', whiteSpace: 'nowrap', flexShrink: 0 }}>
          <b style={{ color: '#111827', fontWeight: 700 }}>{filteredRows.toLocaleString()}</b>
          <span style={{ color: '#d1d5db' }}> / </span>
          {totalRows.toLocaleString()} rows
        </div>
      </div>

      {/* ── Row 2: Dropdown filters ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '8px 16px 10px',
        flexWrap: 'wrap', overflowX: 'auto',
      }}>

        <MultiDropdown label="Order Status"     icon="🚦" options={STATUS_OPTS}                            value={filters.statuses||[]}        onChange={v=>set('statuses',v)}        minW={148}/>
        <MultiDropdown label="Channel"          icon="📡" options={FILTER_OPTIONS.channels}               value={filters.channels||[]}        onChange={v=>set('channels',v)}        minW={130}/>
        <MultiDropdown label="Category"         icon="📚" options={FILTER_OPTIONS.categories}             value={filters.categories||[]}      onChange={v=>set('categories',v)}      minW={130}/>
        <MultiDropdown label="Finance Category" icon="🎓" options={FILTER_OPTIONS.finCats}               value={filters.finCats||[]}          onChange={v=>set('finCats',v)}         minW={165}/>
        <MultiDropdown label="Payment Mode"     icon="💳" options={FILTER_OPTIONS.payments}               value={filters.payments||[]}        onChange={v=>set('payments',v)}        minW={145}/>
        <MultiDropdown label="State"            icon="📍" options={FILTER_OPTIONS.states}                 value={filters.states||[]}          onChange={v=>set('states',v)}          minW={110}/>
        <MultiDropdown label="Warehouse"        icon="🏭" options={FILTER_OPTIONS.warehouses}             value={filters.warehouses||[]}      onChange={v=>set('warehouses',v)}      minW={135}/>
        <MultiDropdown label="Courier"          icon="🚚" options={FILTER_OPTIONS.couriers.filter(Boolean)} value={filters.couriers||[]}      onChange={v=>set('couriers',v)}        minW={120}/>
        <MultiDropdown label="OMS"              icon="💻" options={FILTER_OPTIONS.oms}                    value={filters.oms||[]}             onChange={v=>set('oms',v)}             minW={100}/>
        <MultiDropdown label="Order Type"       icon="📦" options={FILTER_OPTIONS.orderTypes}             value={filters.orderTypes||[]}      onChange={v=>set('orderTypes',v)}      minW={130}/>
        <MultiDropdown label="Order Category"   icon="🗂️" options={FILTER_OPTIONS.orderCats}              value={filters.orderCats||[]}       onChange={v=>set('orderCats',v)}       minW={150}/>
        <MultiDropdown label="Purchase Level"   icon="🏆" options={FILTER_OPTIONS.purchaseLevels}         value={filters.purchaseLevels||[]}  onChange={v=>set('purchaseLevels',v)}  minW={148}/>

      </div>
    </div>
  );
}
