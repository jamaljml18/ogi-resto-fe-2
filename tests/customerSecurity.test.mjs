import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const load = async path => import('data:text/javascript;base64,' + Buffer.from(await readFile(new URL(path, import.meta.url), 'utf8')).toString('base64'));
const {summarizeKasbonPeriod} = await load('../app/models/customerHistoryModel.js');

test('Kasbon dates and mixed historical groups preserve partial settlement', () => {
  const orders = [
    {order_date:'2026-12-01',payment_method:'Kasbon',total_price:10000,kasbon_is_paid:true},
    {order_date:'2026-12-02',payment_method:'Kasbon',total_price:20000,kasbon_is_paid:false},
    {order_date:'2027-01-01',payment_method:'Kasbon',total_price:50000,kasbon_is_paid:true}
  ];
  const summary = summarizeKasbonPeriod(orders,'2026-12');
  assert.equal(summary.isKasbonPaid,false); assert.equal(summary.isKasbonPartiallyPaid,true);
  assert.equal(summary.unpaidKasbon,20000);
  assert.equal(summarizeKasbonPeriod(orders,'2027-01').isKasbonPaid,true);
  assert.equal(summarizeKasbonPeriod([],'2026-12').isKasbonPaid,false);
});

test('Customer requests retry once after 401, admin requests never refresh', async t => {
  const api = await load('../app/models/apiClient.js');
  const oldFetch=globalThis.fetch; t.after(()=>{globalThis.fetch=oldFetch;});
  const calls=[],refresh=[];
  api.configureCustomerTransport(async(token,force)=>{refresh.push(Boolean(force)); return force?'new':'old';});
  globalThis.fetch=async(url,options)=>{
    calls.push(options.headers.get('Authorization'));
    return new Response(JSON.stringify({ok:true}),{status:calls.length===1?401:200});
  };
  await api.apiRequest('/orders',{method:'POST',token:'old',customer:true,body:{paymentToken:'same'}});
  assert.deepEqual(calls,['Bearer old','Bearer new']); assert.deepEqual(refresh,[false,true]);
  refresh.length=0;
  await api.apiRequest('/admin/session',{token:'admin'});
  assert.deepEqual(refresh,[]); assert.equal(calls.at(-1),'Bearer admin');
});

test('Network failures do not retry a checkout', async t => {
  const api=await load('../app/models/apiClient.js');
  const oldFetch=globalThis.fetch; t.after(()=>{globalThis.fetch=oldFetch;});
  let calls=0; globalThis.fetch=async()=>{calls++;throw new Error('network');};
  await assert.rejects(api.apiRequest('/orders',{method:'POST',token:'old',customer:true,body:{}}),/network/);
  assert.equal(calls,1);
});
