export function priceOrder(items:{id:string;qty:number}[],products:{id:string;name:string;price:number;stock:number}[]) {
 const ids=new Set<string>();
 return items.map(item=>{
  if(ids.has(item.id)) throw new Error('Duplicate product in cart.'); ids.add(item.id);
  const p=products.find(p=>p.id===item.id);
  if(!p||p.stock<item.qty) throw new Error('A product is unavailable or has insufficient stock.');
  return {id:p.id,name:p.name,price:p.price,qty:item.qty};
 });
}
