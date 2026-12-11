export type FinancialOrder = {status:string;customer_phone:string;customer_name:string;subtotal:number;delivery_fee:number;total:number;cost_total:number|null;items:{qty:number}[]};
export function salesMetrics(orders:FinancialOrder[]) {
 const sold=orders.filter(o=>o.status==='completed');
 const customers=new Set(orders.map(o=>o.customer_phone.replace(/\D/g,'')));
 const revenue=sold.reduce((n,o)=>n+o.subtotal,0);
 const costKnown=sold.filter(o=>o.cost_total!==null);
 return {customers:customers.size,orders:orders.length,sales:sold.length,units:sold.reduce((n,o)=>n+o.items.reduce((a,i)=>a+i.qty,0),0),revenue,
 delivery:sold.reduce((n,o)=>n+o.delivery_fee,0),receipts:sold.reduce((n,o)=>n+o.total,0),
 profit:costKnown.reduce((n,o)=>n+o.subtotal-(o.cost_total??0),0),missingCosts:sold.length-costKnown.length};
}
