import {describe,it,expect} from 'vitest';
import {salesMetrics,type FinancialOrder} from './sales-metrics';
const order=(patch:Partial<FinancialOrder>={}):FinancialOrder=>({status:'completed',customer_phone:'+256 700 123456',customer_name:'Customer',subtotal:100000,delivery_fee:15000,total:115000,cost_total:60000,items:[{qty:2}],...patch});
describe('sales report',()=>{
 it('counts completed sales only',()=>expect(salesMetrics([order(),order({status:'new'}),order({status:'cancelled'})]).sales).toBe(1));
 it('deduplicates customers by phone',()=>expect(salesMetrics([order(),order({customer_phone:'256700123456'})]).customers).toBe(1));
 it('separates delivery receipts from product revenue and gross profit',()=>expect(salesMetrics([order()])).toMatchObject({revenue:100000,delivery:15000,receipts:115000,profit:40000,units:2}));
 it('reports missing buying costs rather than assuming zero',()=>expect(salesMetrics([order({cost_total:null})])).toMatchObject({profit:0,missingCosts:1}));
});
