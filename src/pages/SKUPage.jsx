import React, { useMemo, useState } from 'react';
import { DataTable, SectionLabel } from '../components/UI';
import { fmt, fmtN, pct, COLORS } from '../utils/dataEngine';

export default function SKUPage({ data }) {
  const [search, setSearch] = useState('');

  const skuData = useMemo(() => {
    const map = {};
    const totalRev = data.reduce((s, r) => s + (r.final_revenue || 0), 0);
    data.forEach(r => {
      const k = r.vco_sku_code || 'Unknown';
      if (!map[k]) map[k] = {
        sku_code: k,
        product_name: r.product_name,
        product_variant_name: r.product_variant_name,
        parent_name: r.parent_name,
        sub_cat_name: r.sub_cat_name,
        vco_brand: r.vco_brand,
        orders: new Set(),
        lines: new Set(),
        qty: 0,
        revenue: 0,
        mrp: r.vco_mrp || r.mrp || 0,
        unit_price: r.vco_unit_price || 0,
      };
      map[k].orders.add(r.vco_external_order_number);
      map[k].lines.add(r.unique_id);
      map[k].qty += r.qty || 0;
      map[k].revenue += r.final_revenue || 0;
    });
    return Object.values(map)
      .map(r => ({
        ...r,
        orders: r.orders.size,
        lines: r.lines.size,
        asp: r.qty > 0 ? r.revenue / r.qty : 0,
        aov: r.orders.size > 0 ? r.revenue / r.orders.size : 0,
        revShare: totalRev > 0 ? r.revenue / totalRev * 100 : 0,
        discount: r.mrp > 0 ? ((r.mrp - r.unit_price) / r.mrp * 100) : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [data]);

  const variantData = useMemo(() => {
    const map = {};
    const totalRev = data.reduce((s, r) => s + (r.final_revenue || 0), 0);
    data.forEach(r => {
      const k = r.product_variant_id || 'Unknown';
      if (!map[k]) map[k] = {
        product_variant_id: k,
        product_variant_name: r.product_variant_name,
        product_name: r.product_name,
        parent_name: r.parent_name,
        sub_cat_name: r.sub_cat_name,
        orders: new Set(), lines: new Set(), qty: 0, revenue: 0,
      };
      map[k].orders.add(r.vco_external_order_number);
      map[k].lines.add(r.unique_id);
      map[k].qty += r.qty || 0;
      map[k].revenue += r.final_revenue || 0;
    });
    return Object.values(map)
      .map(r => ({
        ...r, orders: r.orders.size, lines: r.lines.size,
        asp: r.qty > 0 ? r.revenue / r.qty : 0,
        aov: r.orders.size > 0 ? r.revenue / r.orders.size : 0,
        revShare: totalRev > 0 ? r.revenue / totalRev * 100 : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [data]);

  const filtered = skuData.filter(r =>
    !search || (r.sku_code?.toLowerCase().includes(search.toLowerCase()) ||
    r.product_name?.toLowerCase().includes(search.toLowerCase()) ||
    r.product_variant_name?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
      {/* Search */}
      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍  Search SKU, product name..."
          style={{ flex:1, maxWidth:400, padding:'8px 12px', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8, color:'var(--text)', fontSize:13 }}/>
        {search && <button onClick={() => setSearch('')} style={{ color:'var(--text3)', background:'transparent', fontSize:12 }}>Clear</button>}
        <span style={{ fontSize:12, color:'var(--text3)' }}>{filtered.length} SKUs</span>
      </div>

      <DataTable
        title="SKU-Level Performance"
        data={filtered}
        columns={[
          { key:'sku_code', label:'SKU Code', bold:true },
          { key:'product_name', label:'Product', maxW:180, wrap:true },
          { key:'parent_name', label:'Category' },
          { key:'sub_cat_name', label:'Sub Cat' },
          { key:'vco_brand', label:'Brand' },
          { key:'orders', label:'Orders', right:true },
          { key:'lines', label:'Lines', right:true },
          { key:'qty', label:'Qty', right:true },
          { key:'revenue', label:'Revenue', right:true, render:v=>fmt(v) },
          { key:'revShare', label:'Rev %', right:true, render:v=>`${v.toFixed(1)}%` },
          { key:'asp', label:'ASP', right:true, render:v=>fmt(v) },
          { key:'aov', label:'AOV', right:true, render:v=>fmt(v) },
          { key:'mrp', label:'MRP', right:true, render:v=>fmt(v) },
          { key:'discount', label:'Disc%', right:true, render:v=>`${v.toFixed(1)}%` },
        ]}
        filename="sku_performance"
        maxH={500}
      />

      <DataTable
        title="Product Variant Performance"
        data={variantData}
        columns={[
          { key:'product_variant_id', label:'Variant ID', bold:true },
          { key:'product_variant_name', label:'Variant Name', maxW:200, wrap:true },
          { key:'product_name', label:'Product' },
          { key:'parent_name', label:'Category' },
          { key:'orders', label:'Orders', right:true },
          { key:'lines', label:'Lines', right:true },
          { key:'qty', label:'Qty', right:true },
          { key:'revenue', label:'Revenue', right:true, render:v=>fmt(v) },
          { key:'revShare', label:'Rev %', right:true, render:v=>`${v.toFixed(1)}%` },
          { key:'asp', label:'ASP', right:true, render:v=>fmt(v) },
        ]}
        filename="variant_performance"
        maxH={500}
      />
    </div>
  );
}
