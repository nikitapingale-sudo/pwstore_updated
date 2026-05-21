import React, { useMemo, useState } from 'react';
import { DataTable } from '../components/UI';
import { fmt, STATUS_COLOR, ITEM_STATUS_COLOR } from '../utils/dataEngine';

export default function RawDataPage({ data }) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search) return data;
    const q = search.toLowerCase();
    return data.filter(r =>
      (r.vco_external_order_number||'').toLowerCase().includes(q) ||
      (r.vco_customer_name||'').toLowerCase().includes(q) ||
      (r.product_name||'').toLowerCase().includes(q) ||
      (r.city||'').toLowerCase().includes(q) ||
      (r.state||'').toLowerCase().includes(q)
    );
  }, [data, search]);

  const tableData = useMemo(() => filtered.map(r => ({
    order_date: r.order_date,
    vco_external_order_number: r.vco_external_order_number,
    unique_id: r.unique_id,
    vco_customer_name: r.vco_customer_name,
    vco_channel_name: r.vco_channel_name,
    vco_brand: r.vco_brand,
    parent_name: r.parent_name,
    sub_cat_name: r.sub_cat_name,
    sub_sub_cat_name: r.sub_sub_cat_name,
    product_name: r.product_name,
    product_variant_id: r.product_variant_id,
    product_variant_name: r.product_variant_name,
    vco_sku_code: r.vco_sku_code,
    order_category: r.order_category,
    finance_exam_category: r.finance_exam_category,
    payment_sources: r.payment_sources,
    purchase_level: r.purchase_level,
    order_type: r.order_type,
    oms: r.oms,
    final_order_status: r.final_order_status,
    order_status_group: r.order_status_group,
    final_item_status: r.final_item_status,
    item_status_group: r.item_status_group,
    qty: r.qty,
    final_revenue: r.final_revenue,
    mrp: r.mrp,
    vco_unit_price: r.vco_unit_price,
    delivery_charge: r.delivery_charge,
    total_amount: r.total_amount,
    city: r.city,
    state: r.state,
    warehouse: r.warehouse,
    delivery_partner: r.delivery_partner,
  })), [filtered]);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍  Search order no, customer, product, city..."
          style={{ flex:1, maxWidth:460, padding:'8px 12px', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8, color:'var(--text)', fontSize:13 }}/>
        {search && <button onClick={() => setSearch('')} style={{ background:'transparent', color:'var(--text3)', fontSize:12 }}>Clear</button>}
        <span style={{ fontSize:12, color:'var(--text3)', marginLeft:'auto' }}>
          Showing {filtered.length.toLocaleString()} of {data.length.toLocaleString()} rows
        </span>
      </div>

      <DataTable
        title="Raw Order Data"
        data={tableData}
        columns={[
          { key:'order_date', label:'Date', bold:true },
          { key:'vco_external_order_number', label:'Order No', bold:true },
          { key:'unique_id', label:'Unique ID' },
          { key:'vco_customer_name', label:'Customer' },
          { key:'vco_channel_name', label:'Channel' },
          { key:'vco_brand', label:'Brand' },
          { key:'parent_name', label:'Category' },
          { key:'sub_cat_name', label:'Sub Cat' },
          { key:'product_name', label:'Product' },
          { key:'vco_sku_code', label:'SKU' },
          { key:'order_category', label:'Order Cat' },
          { key:'finance_exam_category', label:'Fin Cat' },
          { key:'payment_sources', label:'Payment' },
          { key:'purchase_level', label:'Purchase Lvl' },
          { key:'order_type', label:'Order Type' },
          { key:'oms', label:'OMS' },
          { key:'order_status_group', label:'Order Status',
            render:(v)=><span style={{ color:STATUS_COLOR[v]||'var(--text2)', fontWeight:600 }}>{v}</span> },
          { key:'item_status_group', label:'Item Status',
            render:(v)=><span style={{ color:ITEM_STATUS_COLOR[v]||'var(--text2)', fontWeight:600 }}>{v}</span> },
          { key:'qty', label:'Qty', right:true },
          { key:'final_revenue', label:'Revenue', right:true, render:v=>fmt(v) },
          { key:'mrp', label:'MRP', right:true, render:v=>fmt(v) },
          { key:'vco_unit_price', label:'Unit Price', right:true, render:v=>fmt(v) },
          { key:'delivery_charge', label:'Del Charge', right:true, render:v=>fmt(v) },
          { key:'city', label:'City' },
          { key:'state', label:'State' },
          { key:'warehouse', label:'Warehouse' },
          { key:'delivery_partner', label:'Courier' },
        ]}
        filename="raw_order_data"
        maxH={600}
      />
    </div>
  );
}
