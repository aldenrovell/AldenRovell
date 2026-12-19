import test from 'node:test';
import assert from 'node:assert/strict';
import {retainedProductOptions} from '../src/lib/product-options.ts';
const existing={title:'Old title',colors:['Black','Beige'],sizes:['35','42'],variants:[{color:'Black',size:'35'},{color:'Beige',size:'42'}]};
test('publishing from the simple admin form does not drop saved variants',()=>{
 const {title,...options}=existing;
 assert.deepEqual(retainedProductOptions({title:'Updated'},existing),options);
});
test('preserves existing apparel packs when the form omits pack settings',()=>{
 assert.deepEqual(retainedProductOptions({}, {packSize:3,sizes:['M']}),{packSize:3,sizes:['M']});
});
test('explicit validated empty options replace old options; new records get no variants by default',()=>{
 assert.deepEqual(retainedProductOptions({colors:[],sizes:[],variants:[]},existing),{colors:[],sizes:[],variants:[]});
 assert.deepEqual(retainedProductOptions({},null),{});
});
