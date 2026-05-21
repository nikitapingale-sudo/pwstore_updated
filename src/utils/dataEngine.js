import { DATA as RAW } from '../data.js';

// ─── Clean nulls ───────────────────────────────────────────────────────────
export const DATA = RAW.map(r => {
  const out = { ...r };
  Object.keys(out).forEach(k => {
    if (out[k] === 'NaN' || out[k] === null || out[k] === undefined) out[k] = null;
  });
  return out;
});

// ─── Filter options ─────────────────────────────────────────────────────────
const uniq = (key) => [...new Set(DATA.map(r => r[key]).filter(Boolean))].sort();

export const FILTER_OPTIONS = {
  channels:       uniq('vco_channel_name'),
  warehouses:     uniq('warehouse'),
  states:         uniq('state'),
  payments:       uniq('payment_sources'),
  oms:            uniq('oms'),
  orderTypes:     uniq('order_type'),
  purchaseLevels: uniq('purchase_level'),
  categories:     uniq('parent_name'),
  finCats:        uniq('finance_exam_category'),
  orderCats:      uniq('order_category'),
  couriers:       uniq('delivery_partner'),
  brands:         uniq('vco_brand'),
  statuses:       ['Cancelled','Delivered','Packed','Received','Return/Refund','RTO/Lost','Shipped'],
};

// ─── Apply filters ──────────────────────────────────────────────────────────
export function applyFilters(filters) {
  const { dateFrom, dateTo, channels, warehouses, states, payments, oms, orderTypes,
          purchaseLevels, categories, statuses, finCats, orderCats, couriers } = filters;
  return DATA.filter(r => {
    if (dateFrom && r.order_date < dateFrom) return false;
    if (dateTo   && r.order_date > dateTo)   return false;
    const ok = (arr, val) => !arr?.length || arr.includes(val);
    if (!ok(channels, r.vco_channel_name)) return false;
    if (!ok(warehouses, r.warehouse)) return false;
    if (!ok(states, r.state)) return false;
    if (!ok(payments, r.payment_sources)) return false;
    if (!ok(oms, r.oms)) return false;
    if (!ok(orderTypes, r.order_type)) return false;
    if (!ok(purchaseLevels, r.purchase_level)) return false;
    if (!ok(categories, r.parent_name)) return false;
    if (!ok(statuses, r.order_status_group)) return false;
    if (!ok(finCats, r.finance_exam_category)) return false;
    if (!ok(orderCats, r.order_category)) return false;
    if (!ok(couriers, r.delivery_partner)) return false;
    return true;
  });
}

// ─── Core metrics ───────────────────────────────────────────────────────────
export function metrics(data) {
  const orders = new Set(data.map(r => r.vco_external_order_number)).size;
  const lines  = new Set(data.map(r => r.unique_id)).size;
  const qty    = data.reduce((s, r) => s + (r.qty || 0), 0);
  const rev    = data.reduce((s, r) => s + (r.final_revenue || 0), 0);
  const mrpSum = data.reduce((s, r) => s + ((r.vco_mrp || r.mrp || 0) * (r.qty || 0)), 0);
  const discount = mrpSum - rev;
  const discPct  = mrpSum > 0 ? discount / mrpSum * 100 : 0;
  const aov  = orders > 0 ? rev / orders : 0;
  const asp  = qty > 0 ? rev / qty : 0;
  const aul  = orders > 0 ? qty / orders : 0; // avg units per order

  const byStatus = groupByKey(data, 'order_status_group');
  const delivered = byStatus['Delivered']?.orders || 0;
  const rto       = byStatus['RTO/Lost']?.orders || 0;
  const cancelled = byStatus['Cancelled']?.orders || 0;
  const shipped   = byStatus['Shipped']?.orders || 0;
  const packed    = byStatus['Packed']?.orders || 0;
  const received  = byStatus['Received']?.orders || 0;
  const inTransit = shipped + packed;

  const delivRate   = orders > 0 ? delivered / orders * 100 : 0;
  const rtoRate     = orders > 0 ? rto / orders * 100 : 0;
  const cancelRate  = orders > 0 ? cancelled / orders * 100 : 0;
  const shippedRate = orders > 0 ? shipped / orders * 100 : 0;

  // delivery charges total
  const delCharges = data.reduce((s, r) => s + (r.delivery_charge || 0), 0);
  const prepaid    = data.filter(r => r.payment_sources === 'Prepaid').length;
  const cod        = data.filter(r => r.payment_sources === 'COD').length;

  return {
    orders, lines, qty, rev, mrpSum, discount, discPct, aov, asp, aul,
    delivered, rto, cancelled, shipped, packed, received, inTransit,
    delivRate, rtoRate, cancelRate, shippedRate,
    delCharges, prepaid, cod,
  };
}

// ─── Group by key helper ────────────────────────────────────────────────────
export function groupByKey(data, key, secondKey = null) {
  const map = {};
  const totalRev = data.reduce((s, r) => s + (r.final_revenue || 0), 0);
  data.forEach(r => {
    const k = (secondKey ? `${r[key]}||${r[secondKey]}` : r[key]) || 'Unknown';
    if (!map[k]) map[k] = { name: k, orders: new Set(), lines: new Set(), qty: 0, revenue: 0 };
    map[k].orders.add(r.vco_external_order_number);
    map[k].lines.add(r.unique_id);
    map[k].qty += r.qty || 0;
    map[k].revenue += r.final_revenue || 0;
  });
  return Object.fromEntries(
    Object.entries(map).map(([k, v]) => [k, {
      ...v,
      orders: v.orders.size,
      lines: v.lines.size,
      asp: v.qty > 0 ? v.revenue / v.qty : 0,
      aov: v.orders.size > 0 ? v.revenue / v.orders.size : 0,
      revShare: totalRev > 0 ? v.revenue / totalRev * 100 : 0,
    }])
  );
}

export function groupArr(data, key) {
  const map = groupByKey(data, key);
  const total = Object.values(map).reduce((s, v) => s + v.revenue, 0);
  return Object.values(map)
    .sort((a, b) => b.revenue - a.revenue)
    .map(r => ({ ...r, revShare: total > 0 ? r.revenue / total * 100 : 0 }));
}

// ─── Date grouping ──────────────────────────────────────────────────────────
export function groupByDate(data, gran = 'day') {
  const map = {};
  data.forEach(r => {
    const d = r.order_date;
    if (!d) return;
    let key = d;
    if (gran === 'week') {
      const dt = new Date(d);
      const day = dt.getDay();
      const mon = new Date(dt); mon.setDate(dt.getDate() - (day === 0 ? 6 : day - 1));
      key = mon.toISOString().split('T')[0];
    } else if (gran === 'month') {
      key = d.slice(0, 7);
    }
    if (!map[key]) map[key] = { date: key, orders: new Set(), lines: new Set(), qty: 0, revenue: 0 };
    map[key].orders.add(r.vco_external_order_number);
    map[key].lines.add(r.unique_id);
    map[key].qty += r.qty || 0;
    map[key].revenue += r.final_revenue || 0;
  });
  return Object.values(map)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(r => ({ ...r, orders: r.orders.size, lines: r.lines.size }));
}

// ─── Pendency analysis ──────────────────────────────────────────────────────
export function pendencyData(data) {
  const today = new Date('2026-05-09');
  return data
    .filter(r => ['Received','Packed','Shipped'].includes(r.order_status_group))
    .map(r => {
      const d = new Date(r.order_date);
      const days = Math.floor((today - d) / 86400000);
      return { ...r, pendencyDays: days };
    });
}

// ─── Formatters ─────────────────────────────────────────────────────────────
export const fmt = (n) => {
  if (!n && n !== 0) return '—';
  return '₹' + Math.round(n).toLocaleString('en-IN');
};
export const fmtN = (n) => {
  if (!n && n !== 0) return '0';
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return String(Math.round(n));
};
export const pct = (n) => `${(n || 0).toFixed(1)}%`;

export function downloadExcel(rows, name) {
  import('xlsx').then(X => {
    const ws = X.utils.json_to_sheet(rows.map(r => {
      const o = {};
      Object.entries(r).forEach(([k, v]) => { o[k] = v instanceof Set ? v.size : v; });
      return o;
    }));
    const wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws, 'Data');
    X.writeFile(wb, `${name}.xlsx`);
  });
}

export const STATUS_COLOR = {
  Delivered: '#059669', Shipped: '#2563eb', Packed: '#7c3aed',
  Received: '#d97706', Cancelled: '#dc2626', 'Return/Refund': '#ea580c',
  'RTO/Lost': '#db2777', Others: '#9ca3af',
};
export const ITEM_STATUS_COLOR = {
  Delivered: '#00c48c', Shipped: '#3d9cf0', Packed: '#a855f7',
  Allocated: '#00d4d4', Confirmed: '#8b85ff', Pending: '#ffc542',
  'Return/Refund': '#ff8c42', 'RTO/Lost': '#ff6b9d', Cancelled: '#ff4d6d', Others: '#5a6080',
};
export const COLORS = ['#4f46e5','#059669','#2563eb','#d97706','#dc2626','#ea580c','#7c3aed','#0891b2','#db2777','#65a30d','#f43f5e','#0e7490'];
