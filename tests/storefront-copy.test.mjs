import test from 'node:test';
import assert from 'node:assert/strict';
import {canPurchase,watchCollectionDescription,productGalleryDisclosure} from '../src/lib/types.ts';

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
