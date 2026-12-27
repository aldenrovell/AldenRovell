import test from 'node:test';
import assert from 'node:assert/strict';
import {canPurchase,watchCollectionDescription,productGalleryDisclosure,productUnavailableCopy} from '../src/lib/types.ts';

const ready={published:true,imagesApproved:true,salesUnitVerified:true,pricePkr:1000,stock:3};

test('watch collection shows truthful copy for active, zero-stock and unverified products',()=>{
  assert.equal(watchCollectionDescription([ready]),'Explore the collection');
  assert.equal(watchCollectionDescription([{...ready,stock:0}]),'Currently out of stock');
  assert.equal(watchCollectionDescription([{...ready,stock:0},ready]),'Explore the collection');
  assert.equal(watchCollectionDescription([{...ready,imagesApproved:false}]),'Check availability');
  assert.equal(watchCollectionDescription([{...ready,stock:null}]),'Check availability');
  assert.equal(watchCollectionDescription([]),'Check availability');
  assert.equal(canPurchase({...ready,stock:0}),false);
});

test('gallery disclosure explains possible AI editing and keeps the unverified-image caveat',()=>{
  for(const imagesApproved of [true,false]) assert.match(productGalleryDisclosure({imagesApproved}),/AI-assisted or digitally styled visuals/);
  assert.match(productGalleryDisclosure({imagesApproved:false}),/awaiting verification/);
  assert.match(productGalleryDisclosure({imagesApproved:true}),/confirm exact appearance/);
  assert.doesNotMatch(productGalleryDisclosure({imagesApproved:true}),/verified against physical stock/i);
});

test('available product receives no unavailable copy and keeps its purchase eligibility',()=>{
  assert.equal(canPurchase(ready),true);
  assert.equal(productUnavailableCopy(ready),null);
});

test('published and otherwise approved zero stock gives honest temporary unavailability',()=>{
  const zero={...ready,stock:0};
  assert.equal(canPurchase(zero),false);
  assert.deepEqual(productUnavailableCopy(zero),{
    title:'Currently out of stock',
    description:'This item is not available to order right now. Contact us to check future availability.'
  });
});

test('missing or unverified product data does not claim a confirmed stock status',()=>{
  for(const p of [
    {...ready,stock:null},
    {...ready,stock:0,imagesApproved:false},
    {...ready,stock:0,salesUnitVerified:false},
    {...ready,stock:0,pricePkr:null},
    {...ready,published:false},
  ]){
    assert.equal(canPurchase(p),false);
    assert.deepEqual(productUnavailableCopy(p),{
      title:'Availability needs confirmation',
      description:'Contact us to confirm price, availability and product details before ordering.'
    });
  }
});
