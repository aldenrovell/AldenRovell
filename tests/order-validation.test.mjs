import test from 'node:test';
import assert from 'node:assert/strict';
import {validatePkPhone,validateOrderPayload,validateContactPayload} from '../src/lib/validate.ts';
import {getDeliveryFee} from '../src/lib/types.ts';
const valid={customer:{name:'Example Customer',phone:'03001234567',city:'Karachi',province:'Sindh',address:'House 15, Example Road, Karachi',notes:''},items:[{id:'P01',quantity:1}],idempotencyKey:'fd0bdab2-5485-4582-824c-0a0c54e019a1'};
test('accepts Pakistani mobile numbers',()=>{assert.equal(validatePkPhone('03001234567'),true);assert.equal(validatePkPhone('+923001234567'),true);assert.equal(validatePkPhone('0300-1234567'),true);});
test('rejects invalid mobile numbers',()=>{assert.equal(validatePkPhone('123'),false);assert.equal(validatePkPhone('0213314567'),false);});
test('accepts legitimate order request',()=>{const v=validateOrderPayload(valid);assert.equal(v.ok,true);if(v.ok)assert.equal(v.value.items[0].id,'P01');});
test('rejects duplicate cart lines',()=>{assert.equal(validateOrderPayload({...valid,items:[{id:'P01',quantity:1},{id:'P01',quantity:1}]}).ok,false);});
test('rejects negative, fractional and excessive quantities',()=>{for(const q of [-1,0,1.5,11])assert.equal(validateOrderPayload({...valid,items:[{id:'P01',quantity:q}]}).ok,false);});
test('rejects malformed IDs and missing order token',()=>{assert.equal(validateOrderPayload({...valid,items:[{id:'not-an-id',quantity:1}]}).ok,false);assert.equal(validateOrderPayload({...valid,idempotencyKey:'123'}).ok,false);});
test('normalizes allowed spaces in phone before database validation',()=>{const result=validateOrderPayload({...valid,customer:{...valid.customer,phone:'0300 1234567'}});assert.equal(result.ok,true);if(result.ok)assert.equal(result.value.customer.phone,'03001234567');});

test('rejects malformed and non-numeric cart quantities without throwing',()=>{
 for(const quantity of [null,'2',undefined,{},[],true]){
  assert.equal(validateOrderPayload({...valid,items:[{id:'P01',quantity}]}).ok,false);
 }
});
test('rejects non-object cart entries without throwing',()=>{
 for(const entry of [null,undefined,5,'bad',[]]){
  assert.equal(validateOrderPayload({...valid,items:[entry]}).ok,false);
 }
});

test('rejects malformed contact bodies without server crashes',()=>{
 for(const body of [null,[],false,5,'text',{}, {name:'A',email:'bad'}]){
  assert.equal(validateContactPayload(body).ok,false);
 }
});
test('accepts valid contact forms and ignores bot honeypot',()=>{
 const valid={name:'Example Customer',email:'example@example.com',phone:'',subject:'A question',body:'Please tell me more about this product.'};
 const good=validateContactPayload(valid);
 assert.equal(good.ok,true);
 if(good.ok){assert.equal(good.honeypot,false);assert.equal(good.value.customer_name,'Example Customer');}
 const bot=validateContactPayload({...valid,website:'https://spam.example'});
 assert.equal(bot.ok,true);
 if(bot.ok)assert.equal(bot.honeypot,true);
});
test('delivery is free for two or more items',()=>{assert.equal(getDeliveryFee(2,199),0);assert.equal(getDeliveryFee(3,250),0);});
test('single item delivery uses the configured shipping fee',()=>{assert.equal(getDeliveryFee(1,199),199);assert.equal(getDeliveryFee(1,250),250);});

test('accepts shoe sizes 35 through 42 with an accompanying color and preserves them',()=>{
 for(const size of ['35','36','37','38','39','40','41','42']){
  const result=validateOrderPayload({...valid,items:[{id:'PFOOTTEST',quantity:1,color:'Milk Tea',size}]});
  assert.equal(result.ok,true);if(result.ok)assert.equal(result.value.items[0].size,size);
 }
});
test('requires a complete supported footwear size and color',()=>{
 for(const variant of [{color:'Beige',size:'34'},{color:'Beige',size:'43'},{color:'Beige',size:35},{color:'Beige',size:'35-42'},{color:'Beige'},{size:'35'}]){
  assert.equal(validateOrderPayload({...valid,items:[{id:'PFOOTTEST',quantity:1,...variant}]}).ok,false);
 }
});
test('preserves existing apparel variant support',()=>{
 assert.equal(validateOrderPayload({...valid,items:[{id:'P01',quantity:1,color:'Black',size:'M'}]}).ok,true);
});

test('accepts confirmed single-digit and two-digit footwear sizes as exact strings',()=>{
 for(const size of ['7','8','9','10']){
  const r=validateOrderPayload({...valid,items:[{id:'PFOOTTEST',quantity:1,color:'White',size}]});
  assert.equal(r.ok,true);if(r.ok)assert.equal(r.value.items[0].size,size);
 }
});
test('rejects unconfigured neighboring sizes and unpaired variant fields',()=>{
 for(const line of [{size:'6',color:'White'},{size:'11',color:'White'},{size:'08',color:'White'},{size:8,color:'White'},{size:'8'}]){
  assert.equal(validateOrderPayload({...valid,items:[{id:'PFOOTTEST',quantity:1,...line}]}).ok,false);
 }
});
