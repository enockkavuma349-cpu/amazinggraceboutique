import * as React from 'react';
import {useServerFn} from '@tanstack/react-start';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {Plus,Save} from 'lucide-react';
import {adminProducts,saveProduct,uploadProductPhoto,inventoryActivity} from '@/lib/products.functions';
import {listOrders,setOrderStatus} from '@/lib/orders.functions';
import {CATEGORIES,formatUGX} from '@/lib/catalog';
import {salesMetrics} from '@/lib/sales-metrics';
import {useShop} from '@/lib/shop-store';
import type {ProductInput} from '@/lib/products.schema';
type Inventory=Awaited<ReturnType<typeof adminProducts>>[number];
const inputClass='mt-1 w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground';
const buttonClass='inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground';
export function InventoryDashboard(){
 const client=useQueryClient(); const load=useServerFn(adminProducts); const save=useServerFn(saveProduct); const upload=useServerFn(uploadProductPhoto);
 const activityFn=useServerFn(inventoryActivity); const {products}=useShop();
 const inventory=useQuery({queryKey:['admin-products'],queryFn:()=>load()});
 const activity=useQuery({queryKey:['inventory-activity'],queryFn:()=>activityFn()});
 const [editing,setEditing]=React.useState<Inventory|null|undefined>(undefined);const [term,setTerm]=React.useState('');const [category,setCategory]=React.useState('All');
 const mutation=useMutation({mutationFn:async({fields,photo}:{fields:ProductInput;photo:File|null})=>{
   let image=fields.image;
   if(photo){const form=new FormData();form.set('photo',photo);image=await upload({data:form});}
   return save({data:{...fields,image}});
 },onSuccess:async()=>{await Promise.all([client.invalidateQueries({queryKey:['products']}),client.invalidateQueries({queryKey:['admin-products']}),client.invalidateQueries({queryKey:['inventory-activity']})]);setEditing(undefined);}});
 const rows=(inventory.data??[]).filter(p=>(category==='All'||p.category===category)&&(!term||p.name.toLowerCase().includes(term.toLowerCase())||String(p.slot).includes(term)));
 return <>
 <div className="mt-6 flex flex-wrap items-center justify-between gap-3"><p className="text-muted-foreground">{inventory.data?.length??0} saved slots · visible to shoppers</p><button className={buttonClass} onClick={()=>{mutation.reset();setEditing(null);}}><Plus className="size-5"/>Add slot</button></div>
 {editing!==undefined&&<section className="mt-4 rounded-xl border border-border bg-card p-5"><h2 className="font-serif text-2xl font-bold">{editing?'Edit slot':'Add slot'}</h2>
 <form key={editing?.id??'new'} onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);const photo=f.get('photo');mutation.mutate({fields:{...(editing?{id:editing.id}:{}),slot:Number(f.get('slot')),name:String(f.get('name')),category:String(f.get('category')) as ProductInput['category'],subcategory:String(f.get('subcategory')),price:Number(f.get('price')),stock:Number(f.get('stock')),unit_cost:String(f.get('cost'))===''?null:Number(f.get('cost')),image:editing?.image??null,description:String(f.get('description'))},photo:photo instanceof File&&photo.size>0?photo:null});}}>
 <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
 <label>Slot number<input name="slot" type="number" min="1" step="1" required defaultValue={editing?.slot} className={inputClass}/></label>
 <label>Product name<input name="name" required maxLength={160} defaultValue={editing?.name} className={inputClass}/></label>
 <label>Category<select name="category" defaultValue={editing?.category??'Clothes'} className={inputClass}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Group (e.g. Dresses)<input name="subcategory" defaultValue={editing?.subcategory} className={inputClass}/></label>
 <label>Selling price (UGX)<input name="price" type="number" min="0" step="1" required defaultValue={editing?.price} className={inputClass}/></label>
 <label>Buying cost per item (UGX)<input name="cost" type="number" min="0" step="1" defaultValue={editing?.unit_cost??''} className={inputClass}/><span className="text-xs text-muted-foreground">Private; needed to calculate profit.</span></label>
 <label>Stock quantity<input name="stock" type="number" min="0" step="1" required defaultValue={editing?.stock??1} className={inputClass}/></label>
 <label>Product photo<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className={inputClass}/><span className="text-xs text-muted-foreground">Optional · JPG, PNG or WebP · up to 5 MB</span></label>
 <label className="sm:col-span-2">Description<textarea name="description" defaultValue={editing?.description} className={inputClass}/></label>
 </div>{mutation.error&&<p role="alert" className="mt-3 text-destructive">{mutation.error.message}</p>}
 <div className="mt-4 flex gap-3"><button type="submit" disabled={mutation.isPending} className={buttonClass}><Save className="size-4"/>{mutation.isPending?'Saving…':'Save slot'}</button><button type="button" disabled={mutation.isPending} className={buttonClass} onClick={()=>setEditing(undefined)}>Cancel</button></div></form></section>}
 <div className="mt-6 flex flex-wrap gap-3"><label className="min-w-0 flex-1">Search inventory<input value={term} onChange={e=>setTerm(e.target.value)} placeholder="Name or slot number" className={inputClass}/></label><label>Filter category<select value={category} onChange={e=>setCategory(e.target.value)} className={inputClass}><option>All</option>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label></div>
 {inventory.isPending&&<p className="mt-4">Loading inventory…</p>}{inventory.error&&<p role="alert">Could not load inventory. <button onClick={()=>inventory.refetch()}>Retry</button></p>}
 <div className="mt-4 overflow-x-auto rounded-lg border border-border bg-card"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-secondary"><tr>{['Slot','Photo','Name','Category','Price','Buying cost','Stock','Actions'].map(h=><th className="p-3" key={h}>{h}</th>)}</tr></thead><tbody>{rows.map(p=><tr key={p.id} className="border-t border-border"><td className="p-3">{p.slot}</td><td className="p-3">{products.find(x=>x.id===p.id)?.image?<img src={products.find(x=>x.id===p.id)?.image??''} alt={p.name} className="size-12 rounded object-cover"/>:'No photo'}</td><td className="p-3">{p.name}</td><td className="p-3">{p.category}{p.subcategory&&` · ${p.subcategory}`}</td><td className="p-3">{formatUGX(p.price)}</td><td className="p-3">{p.unit_cost===null?'Not set':formatUGX(p.unit_cost)}</td><td className="p-3">{p.stock}</td><td className="p-3"><button className={buttonClass} onClick={()=>{mutation.reset();setEditing(p);}}>Edit slot</button></td></tr>)}</tbody></table>{!inventory.isPending&&!inventory.error&&rows.length===0&&<p className="p-6 text-muted-foreground">No slots yet. Tap Add slot to enter your first product.</p>}</div>
 <SalesDashboard/>
 <section className="mt-10"><h2 className="font-serif text-2xl font-bold">Activity log</h2><div className="mt-3 rounded-lg border border-border bg-card">{activity.error?<p className="p-4">Could not load activity.</p>:activity.data?.length===0?<p className="p-4 text-muted-foreground">No activity recorded yet.</p>:activity.data?.map(a=><p className="border-b border-border p-3 text-sm" key={a.id}>{a.message}<span className="ml-3 text-muted-foreground">{new Date(a.created_at).toLocaleString()}</span></p>)}</div></section>
 </>;
}
function SalesDashboard(){
 const client=useQueryClient();const fetch=useServerFn(listOrders);const update=useServerFn(setOrderStatus);
 const orders=useQuery({queryKey:['admin-orders'],queryFn:()=>fetch()});
 const mutation=useMutation({mutationFn:update,onSuccess:()=>client.invalidateQueries({queryKey:['admin-orders']})});
 const financial=(orders.data??[]).map(o=>({...o,items:(Array.isArray(o.items)?o.items:[]) as {qty:number}[]}));const metrics=salesMetrics(financial);
 const stats=[['Customers',metrics.customers],['Orders placed',metrics.orders],['Completed sales',metrics.sales],['Items sold',metrics.units],['Product sales',formatUGX(metrics.revenue)],['Delivery collected',formatUGX(metrics.delivery)],['Total collected',formatUGX(metrics.receipts)],['Gross profit (known costs)',formatUGX(metrics.profit)]];
 const customers=new Map<string,{name:string;phone:string;orders:number;spent:number}>();
 for(const o of financial){const key=o.customer_phone.replace(/\D/g,'');const c=customers.get(key)??{name:o.customer_name,phone:o.customer_phone,orders:0,spent:0};c.orders++;if(o.status==='completed')c.spent+=o.total;customers.set(key,c);}
 return <section className="mt-10"><div className="flex items-center justify-between"><h2 className="font-serif text-2xl font-bold">Sales and profit</h2><button className={buttonClass} onClick={()=>orders.refetch()}>Refresh orders</button></div><p className="mt-2 text-sm text-muted-foreground">Only completed orders count as sales. Mark completed only after payment and delivery. Gross profit = product sales − buying costs; delivery and other business expenses are excluded.</p>
 {orders.isPending?<p className="p-4">Loading orders…</p>:orders.error?<p role="alert" className="p-4 text-destructive">Could not load orders.</p>:<><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{stats.map(([name,value])=><div key={name} className="rounded-lg border border-border bg-card p-4"><p className="text-xs text-muted-foreground">{name}</p><p className="mt-1 text-xl font-bold">{value}</p></div>)}</div>{metrics.missingCosts>0&&<p className="mt-3 text-destructive">{metrics.missingCosts} completed orders have missing buying costs. Their profit is not included.</p>}
 <h3 className="mt-8 font-serif text-xl font-bold">Customer table</h3><div className="mt-3 overflow-x-auto rounded-lg border border-border bg-card"><table className="w-full min-w-[500px] text-left text-sm"><thead><tr>{['Customer','Phone','Orders','Completed spending'].map(h=><th key={h} className="p-3">{h}</th>)}</tr></thead><tbody>{Array.from(customers.values()).map(c=><tr key={c.phone} className="border-t border-border"><td className="p-3">{c.name}</td><td className="p-3">{c.phone}</td><td className="p-3">{c.orders}</td><td className="p-3">{formatUGX(c.spent)}</td></tr>)}</tbody></table>{customers.size===0&&<p className="p-4 text-muted-foreground">No customers yet.</p>}</div>
 <h3 className="mt-8 font-serif text-xl font-bold">Customer orders</h3>{mutation.error&&<p role="alert" className="text-destructive">{mutation.error.message}</p>}
 <div className="mt-3 divide-y divide-border rounded-lg border border-border bg-card">{orders.data?.length===0&&<p className="p-4 text-muted-foreground">No orders yet.</p>}{orders.data?.map(o=><details className="p-4" key={o.id}><summary className="flex flex-wrap justify-between gap-2 text-sm"><span>{o.reference} · {o.customer_name}</span><strong>{formatUGX(o.total)} · {o.status}</strong></summary><div className="mt-3 space-y-2 text-sm"><p>Phone: {o.customer_phone} · Email: {o.customer_email??'—'}</p><p>Address: {o.delivery_address}</p><p>Payment method: {o.payment_method} · {new Date(o.created_at).toLocaleString()}</p><p>Items: {((Array.isArray(o.items)?o.items:[]) as {name:string;qty:number}[]).map(i=>`${i.qty} × ${i.name}`).join(', ')}</p>{o.notes&&<p>Notes: {o.notes}</p>}<p>Buying costs: {o.cost_total===null?'Not recorded':formatUGX(o.cost_total)}</p><label>Order status<select aria-label={`Order status ${o.reference}`} value={o.status} disabled={mutation.isPending} onChange={e=>mutation.mutate({data:{id:o.id,status:e.target.value as 'new'|'completed'|'cancelled'}})} className={inputClass}><option value="new">New / unpaid</option><option value="completed">Completed / paid and delivered</option><option value="cancelled">Cancelled</option></select></label></div></details>)}</div></>}
 </section>;
}
