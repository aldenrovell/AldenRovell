export type GalleryImage={src:string;alt:string;role:string};
export type ProductVariant={color:string;size:string;sku?:string;materialLabel?:string;stock?:number|null};
export type Product={id:string;slug:string;title:string;category:string;shortDescription:string;description:string;features:string[];reviewNote:string;sku:string;seoTitle:string;metaDescription:string;images:GalleryImage[];pricePkr:number|null;stock:number|null;published:boolean;imagesApproved:boolean;salesUnitVerified:boolean;colors?:string[];sizes?:string[];variants?:ProductVariant[];packSize?:number};
export type CartItem={id:string;quantity:number;color?:string;size?:string};
export type StoreSettings={codEnabled:boolean;shippingFeePkr:number|null;notice:string|null};
export const formatPrice=(n:number|null)=> n===null?'Price pending':`Rs. ${n.toLocaleString('en-PK')}`;
export const canPurchase=(p:Product)=>p.published&&p.imagesApproved&&p.salesUnitVerified&&p.pricePkr!==null&&p.stock!==null&&p.stock>0;
// A zero-stock listing is not a new or unverified collection. Keep purchase eligibility unchanged.
export const productUnavailableCopy=(product:Product)=>{
 if(canPurchase(product))return null;
 if(product.published&&product.imagesApproved&&product.salesUnitVerified&&product.pricePkr!==null&&product.stock===0)
   return {title:'Currently out of stock',description:'This item is not available to order right now. Contact us to check future availability.'};
 return {title:'Availability needs confirmation',description:'Contact us to confirm price, availability and product details before ordering.'};
};
// Category cards must not advertise a watch as available merely because its listing is published.
export const watchCollectionDescription=(products:Product[])=>{
 if(products.some(canPurchase))return 'Explore the collection';
 if(products.length>0&&products.every(p=>p.stock===0))return 'Currently out of stock';
 return 'Check availability';
};
// The approval flag does not prove that a photo matches physical stock.
export const productGalleryDisclosure=(product:Pick<Product,'imagesApproved'>)=>product.imagesApproved
 ? 'Product images may include AI-assisted or digitally styled visuals. Please contact us to confirm exact appearance and details before ordering.'
 : 'Product images may include AI-assisted or digitally styled visuals and are awaiting verification. Please contact us before ordering.';
export const hasVariants=(p:Product)=>Array.isArray(p.variants)&&p.variants.length>0;
export const packColorOptions=(p:Product)=>Array.isArray(p.colors)?p.colors:[];
export const parsePackColors=(selection?:string)=>typeof selection==='string'?selection.split(' + ').map(v=>v.trim()):[];
export const validPackSelection=(p:Product,item:Pick<CartItem,'color'|'size'>)=>{const selected=parsePackColors(item.color);return p.packSize===3&&selected.length===3&&selected.every(c=>packColorOptions(p).includes(c))&&!!item.size&&!!p.sizes?.includes(item.size);};
export const validVariant=(p:Product,item:Pick<CartItem,'color'|'size'>)=>p.packSize===3?validPackSelection(p,item):!hasVariants(p)?(!item.color&&!item.size):!!item.color&&!!item.size&&p.variants!.some(v=>v.color===item.color&&v.size===item.size);
export const cartItemKey=(item:Pick<CartItem,'id'|'color'|'size'>)=>[item.id,item.color||'',item.size||''].join('::');
export const matchingImage=(p:Product,color?:string)=>color?p.images.find(i=>i.role.toLowerCase().includes(color.toLowerCase()))??p.images[0]:p.images[0];
export const itemsAvailable=(items:CartItem[],products:Product[])=>items.length>0&&items.every(item=>{const p=products.find(p=>p.id===item.id);return !!p&&canPurchase(p)&&validVariant(p,item)&&Number.isInteger(item.quantity)&&item.quantity>0&&item.quantity<=10;})&&products.every(p=>items.filter(i=>i.id===p.id).reduce((a,i)=>a+i.quantity,0)<=(p.stock??0));
export const getDeliveryFee=(quantity:number,shippingFeePkr:number|null=null):number=>quantity>=2?0:(shippingFeePkr??199);
