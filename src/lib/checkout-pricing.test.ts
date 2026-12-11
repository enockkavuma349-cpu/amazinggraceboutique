import {it,expect} from 'vitest';
import {priceOrder} from './checkout-pricing';
const products=[{id:'a',name:'Dress',price:80000,stock:2}];
it('uses saved product names and prices',()=>expect(priceOrder([{id:'a',qty:1}],products)).toEqual([{id:'a',name:'Dress',price:80000,qty:1}]));
it('rejects removed products and excess quantities',()=>{expect(()=>priceOrder([{id:'b',qty:1}],products)).toThrow();expect(()=>priceOrder([{id:'a',qty:3}],products)).toThrow();});
it('rejects duplicate lines',()=>expect(()=>priceOrder([{id:'a',qty:1},{id:'a',qty:1}],products)).toThrow());
