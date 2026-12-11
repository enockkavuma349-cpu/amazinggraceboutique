import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { isAdminEmail } from './admin-email';
import { productInput } from './products.schema';
import type { Product } from './catalog';
export const listProducts = createServerFn({method:'GET'}).handler(async () => {
  const { publicClient, photoUrls } = await import('./products.server');
  const client=publicClient(); const rows:Product[]=[];
  for(let offset=0;;offset+=1000) {
    const {data,error}=await client.from('products').select('id,slot,name,category,subcategory,price,stock,image,description').order('slot').range(offset,offset+999);
    if(error) throw new Error('Could not load products.');
    rows.push(...(data as Product[])); if(data.length<1000) break;
  }
  return photoUrls(rows);
});
export const adminProducts = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async ({context})=>{
  if(!isAdminEmail((context.claims as {email?:string}).email)) throw new Error('Forbidden');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const rows:(Product & {unit_cost:number|null})[]=[];
  for(let offset=0;;offset+=1000) {
    const {data,error}=await supabaseAdmin.from('products').select('*,product_costs(unit_cost)').order('slot').range(offset,offset+999);
    if(error) throw new Error('Could not load inventory.');
    rows.push(...data.map(p=>({...p,category:p.category as Product['category'],unit_cost:p.product_costs?.unit_cost??null}))); if(data.length<1000) break;
  }
  return rows;
});
export const saveProduct = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((data:unknown)=>productInput.parse(data)).handler(async({data,context})=>{
  if(!isAdminEmail((context.claims as {email?:string}).email)) throw new Error('Forbidden');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {unit_cost,id,...fields}=data;
  const result=id ? await supabaseAdmin.from('products').update(fields).eq('id',id).select('id').single() : await supabaseAdmin.from('products').insert(fields).select('id').single();
  if(result.error) throw new Error(result.error.code==='23505'?'That slot number is already in use.':'Could not save the slot.');
  const cost=await supabaseAdmin.from('product_costs').upsert({product_id:result.data.id,unit_cost});
  if(cost.error) throw new Error('Slot saved, but buying cost could not be saved. Try again.');
  await supabaseAdmin.from('inventory_activity').insert({message:`${id?'Updated':'Added'} slot ${data.slot}: ${data.name}`});
  return {id:result.data.id};
});
export const uploadProductPhoto=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((data:FormData)=>{
  const file=data.get('photo');
  if(!(file instanceof File)||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024) throw new Error('Choose a JPG, PNG or WebP photo under 5 MB.');
  return {file};
}).handler(async({data,context})=>{
  if(!isAdminEmail((context.claims as {email?:string}).email)) throw new Error('Forbidden');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const path=`photo/${crypto.randomUUID()}`;
  const {error}=await supabaseAdmin.storage.from('product-photos').upload(path,await data.file.arrayBuffer(),{contentType:data.file.type});
  if(error) throw new Error('Could not upload photo.'); return path;
});
export const inventoryActivity=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  if(!isAdminEmail((context.claims as {email?:string}).email)) throw new Error('Forbidden');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data,error}=await supabaseAdmin.from('inventory_activity').select('*').order('created_at',{ascending:false}).limit(40);
  if(error) throw new Error('Could not load activity.'); return data;
});
