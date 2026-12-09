import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
async function harness() {
  const storage=new Map(); let resolver;
  const context={URL,URLSearchParams,Map,Set,Date,JSON,Error,Event,atob,btoa,
    process:{env:{NEXT_PUBLIC_SUPABASE_URL:'https://example.invalid',NEXT_PUBLIC_SUPABASE_ANON_KEY:'test'}},
    window:{dispatchEvent(){}}, localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    sessionStorage:{getItem(){},removeItem(){}},configureCustomerTransport:fn=>{resolver=fn;},apiRequest:async()=>{},fetch:null};
  const source=(await readFile(new URL('../app/models/customerAuthModel.js',import.meta.url),'utf8')).replace(/^import .*;$/gm,'').replace(/export /g,'');
  vm.createContext(context);vm.runInContext(source+';globalThis.model=customerAuthModel;globalThis.save=saveCustomerSession;globalThis.clear=clearCustomerSession;globalThis.stored=getStoredCustomerSession;',context);
  return {context,resolve:(...args)=>resolver(...args)};
}
const jwt=sub=>'x.'+Buffer.from(JSON.stringify({sub})).toString('base64url')+'.sig';

test('Concurrent refresh is deduplicated and revoked sessions cannot revive after logout',async()=>{
  const h=await harness(); const token=jwt('A');
  h.context.save({access_token:token,refresh_token:'r',expires_at:1});
  let calls=0,complete;
  h.context.fetch=async()=>{calls++;return new Promise(r=>{complete=r;});};
  const one=h.resolve(token),two=h.resolve(token);await Promise.resolve();
  assert.equal(calls,1);
  h.context.clear();
  complete({ok:true,json:async()=>({access_token:jwt('A2'),refresh_token:'new',expires_in:3600})});
  const results=await Promise.allSettled([one,two]);
  assert.ok(results.every(r=>r.status==='rejected'));assert.equal(h.context.stored(),null);
});

test('Transient refresh outage preserves session and retry can succeed',async()=>{
  const h=await harness();const token=jwt('A');h.context.save({access_token:token,refresh_token:'r',expires_at:1});
  h.context.fetch=async()=>({ok:false,status:503,json:async()=>({})});
  await assert.rejects(h.resolve(token));assert.equal(h.context.stored().refresh_token,'r');
  h.context.fetch=async()=>({ok:true,json:async()=>({access_token:token+'2',refresh_token:'r2',expires_in:3600})});
  assert.equal(await h.resolve(token),token+'2');
});

test('Old account request cannot run under a newly signed-in account',async()=>{
  const h=await harness();h.context.save({access_token:jwt('A'),refresh_token:'a',expires_in:3600});
  h.context.save({access_token:jwt('B'),refresh_token:'b',expires_in:3600});
  await assert.rejects(h.resolve(jwt('A')),/Akun telah berubah/);
});
