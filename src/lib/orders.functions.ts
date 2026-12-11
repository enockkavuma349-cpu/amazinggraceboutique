import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isAdminEmail } from "./admin-email";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { priceOrder } from "./checkout-pricing";

const itemSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number().int().nonnegative(),
  qty: z.number().int().positive(),
});

const placeOrderSchema = z.object({
  customer_name: z.string().trim().min(2).max(120),
  customer_phone: z.string().trim().min(7).max(30),
  customer_email: z.string().trim().email().max(160).optional().or(z.literal("")),
  delivery_address: z.string().trim().min(4).max(400),
  notes: z.string().trim().max(600).optional().or(z.literal("")),
  payment_method: z.enum(["card", "mtn", "airtel", "cod"]),
  items: z.array(itemSchema).min(1).max(100),
  delivery_fee: z.number().int().nonnegative(),
});

export type PlaceOrderInput = z.infer<typeof placeOrderSchema>;

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => placeOrderSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const {data: products,error: productError}=await supabaseAdmin.from("products").select("id,name,price,stock").in("id",data.items.map(i=>i.id));
    if(productError) throw new Error("Could not verify product prices.");
    const items=priceOrder(data.items,products??[]);
    const {data: costs}=await supabaseAdmin.from("product_costs").select("product_id,unit_cost").in("product_id",items.map(i=>i.id));
    const known=items.every(i=>costs?.some(c=>c.product_id===i.id&&c.unit_cost!==null));
    const costTotal=known?items.reduce((n,i)=>n+(costs?.find(c=>c.product_id===i.id)?.unit_cost??0)*i.qty,0):null;
    const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
    const deliveryFee = 15000;
    const total = subtotal + deliveryFee;
    const reference = `AGB-${Date.now().toString(36).toUpperCase()}`;

    const { data: saved, error } = await supabaseAdmin.from("orders").insert({
      reference,
      customer_name: data.customer_name,
      customer_phone: data.customer_phone,
      customer_email: data.customer_email || null,
      delivery_address: data.delivery_address,
      notes: data.notes || null,
      payment_method: data.payment_method,
      items,
      subtotal,
      delivery_fee: deliveryFee,
      total,
      status: "new",
    }).select("id").single();
    if (error) throw new Error(error.message);

    await supabaseAdmin.from("order_financials").insert({order_id:saved.id,cost_total:costTotal});
    return { reference, subtotal, total };
  });

export const getOrder = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ reference: z.string().min(4).max(40) }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("orders")
      .select(
        "reference, customer_name, delivery_address, payment_method, items, subtotal, delivery_fee, total, status, created_at",
      )
      .eq("reference", data.reference)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return row;
  });

export const listOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
  if (!isAdminEmail((context.claims as { email?: string }).email)) throw new Error("Forbidden");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const rows=[];
  for(let offset=0;;offset+=1000) {
    const {data,error}=await supabaseAdmin.from("orders").select("*,order_financials(cost_total)").order("created_at",{ascending:false}).range(offset,offset+999);
    if(error) throw new Error("Could not load orders.");
    rows.push(...data.map(o=>({...o,cost_total:o.order_financials?.cost_total??null}))); if(data.length<1000) break;
  }
  return rows;
});
export const setOrderStatus=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((data:unknown)=>z.object({id:z.string().uuid(),status:z.enum(['new','completed','cancelled'])}).parse(data)).handler(async({data,context})=>{
  if(!isAdminEmail((context.claims as {email?:string}).email)) throw new Error('Forbidden');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {error}=await supabaseAdmin.from('orders').update({status:data.status}).eq('id',data.id);
  if(error) throw new Error('Could not update order.'); return {ok:true};
});
