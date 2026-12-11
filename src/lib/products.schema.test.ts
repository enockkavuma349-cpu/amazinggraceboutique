import {it,expect} from 'vitest';
import {productInput} from './products.schema';
const valid={slot:42,name:'Red dress',category:'Clothes',price:80000,stock:3,unit_cost:40000,image:null};
it('accepts owner-entered slot number name price and category',()=>expect(productInput.parse(valid)).toMatchObject(valid));
it('rejects an empty name',()=>expect(productInput.safeParse({...valid,name:''}).success).toBe(false));
it('rejects invalid slot numbers and negative prices',()=>{expect(productInput.safeParse({...valid,slot:0}).success).toBe(false);expect(productInput.safeParse({...valid,price:-1}).success).toBe(false);});
