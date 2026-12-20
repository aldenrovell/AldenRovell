'use client';
import Image from 'next/image';
import Link from 'next/link';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import type {FormEvent} from 'react';
import {useSearchParams,useRouter} from 'next/navigation';
import {ArrowUpRight,RefreshCcw,Search,ShieldCheck,SlidersHorizontal,Truck,X} from 'lucide-react';
import {formatPrice,getDeliveryFee,type Product,type StoreSettings} from '@/lib/types';
const SORTS=[
 {value:'featured',label:'Featured'},
 {value:'az',label:'Name: A to Z'},
 {value:'za',label:'Name: Z to A'}
] as const;
type SortValue=typeof SORTS[number]['value'];
type GroupKey='footwear'|'jewellery'|'massagers'|'watches'|'tshirts'|'accessories'|'more';
const GROUPS:ReadonlyArray<{key:GroupKey;label:string}>=[
 {key:'footwear',label:'Footwear'},
 {key:'jewellery',label:'Jewellery'},
 {key:'massagers',label:'Massagers'},
 {key:'watches',label:'Watches'},
 {key:'tshirts',label:'T-Shirts'},
 {key:'accessories',label:'Accessories'},
 {key:'more',label:'More'}
];
const topCategory=(p:Product)=>p.category.split('/')[0].trim();
const categoryPart=(p:Product)=>p.category.split('/').slice(1).join('/').trim();
function groupKey(name:string):GroupKey{
 const n=name.toLowerCase();
 if(n.includes('footwear')||n.includes('shoe'))return 'footwear';
 if(n.includes('jewellery'))return 'jewellery';
 if(n.includes('massager'))return 'massagers';
 if(n.includes('watch'))return 'watches';
 if(n.includes('t-shirt')||n.includes('tshirt'))return 'tshirts';
 if(n.includes('accessor'))return 'accessories';
 return 'more';
}
function inCategory(p:Product,categoryParam:string,exactTop:boolean){
 if(!categoryParam)return true;
 const top=topCategory(p);
 if(exactTop){
  if(top===categoryParam)return true;
  return categoryParam==='Footwear'&&groupKey(top)==='footwear';
 }
 return groupKey(top)===groupKey(categoryParam);
}
function inAudience(p:Product,audience:string,categoryParam:string){
 if(audience!=='men'&&audience!=='women')return true;
 if(groupKey(categoryParam)!=='footwear')return true;
 const top=topCategory(p).toLowerCase();
 const part=categoryPart(p).toLowerCase();
 return audience==='men'
  ?top.includes("men's")||part.startsWith("men's")
  :top.includes("women's")||part.startsWith("women's");
}
export function ShopExplorer({products,settings}:{products:Product[];settings:StoreSettings}){
 const router=useRouter();
 const params=useSearchParams();
 const categoryParam=params.get('category')||'';
 const audience=params.get('audience')||'';
 const subcategory=params.get('subcategory')||'';
 const [search,setSearch]=useState('');
 const [sort,setSort]=useState<SortValue>('featured');
 const [minDraft,setMinDraft]=useState('');
 const [maxDraft,setMaxDraft]=useState('');
 const [priceMin,setPriceMin]=useState<number|null>(null);
 const [priceMax,setPriceMax]=useState<number|null>(null);
 const [filtersOpen,setFiltersOpen]=useState(false);
 const filterButtonRef=useRef<HTMLButtonElement|null>(null);
 const drawerRef=useRef<HTMLDivElement|null>(null);
 const topNames=useMemo(()=>new Set(products.map(topCategory)),[products]);
 const exactTop=Boolean(categoryParam)&&topNames.has(categoryParam);
 const activeGroupKey:GroupKey|null=categoryParam?groupKey(categoryParam):null;
 const showAudience=activeGroupKey==='footwear'&&(!categoryParam||categoryParam==='Footwear'||categoryParam==='Shoes');
 const priceBounds=useMemo(()=>{
  const values=products.map(p=>p.pricePkr).filter((value):value is number=>typeof value==='number');
  if(!values.length)return null;
  return {min:Math.min(...values),max:Math.max(...values)};
 },[products]);
 const categoryOptions=useMemo(()=>{
  const counts=new Map<GroupKey,number>();
  products.forEach(p=>{
   const key=groupKey(topCategory(p));
   counts.set(key,(counts.get(key)||0)+1);
  });
  return GROUPS.filter(group=>counts.has(group.key)).map(group=>({...group,count:counts.get(group.key)||0}));
 },[products]);
 const subcategoryOptions=useMemo(()=>{
  if(!categoryParam)return [];
  const counts=new Map<string,number>();
  products.forEach(p=>{
   if(!inCategory(p,categoryParam,exactTop)||!inAudience(p,audience,categoryParam))return;
   const part=categoryPart(p);
   if(part)counts.set(part,(counts.get(part)||0)+1);
  });
  return [...counts.entries()].sort((a,b)=>a[0].localeCompare(b[0]));
 },[products,categoryParam,audience,exactTop]);
 const filtered=useMemo(()=>{
  const term=search.trim().toLowerCase();
  const items=products.filter(p=>{
   if(!inCategory(p,categoryParam,exactTop))return false;
   if(!inAudience(p,audience,categoryParam))return false;
   if(subcategory&&categoryPart(p)!==subcategory)return false;
   if(term&&!`${p.title} ${p.category} ${p.shortDescription}`.toLowerCase().includes(term))return false;
   const price=p.pricePkr;
   if(priceMin!==null&&(price===null||price<priceMin))return false;
   if(priceMax!==null&&(price===null||price>priceMax))return false;
   return true;
  });
  const sorted=[...items];
  if(sort==='az')sorted.sort((a,b)=>a.title.localeCompare(b.title));
  else if(sort==='za')sorted.sort((a,b)=>b.title.localeCompare(a.title));
  return sorted;
 },[products,categoryParam,exactTop,audience,subcategory,search,priceMin,priceMax,sort]);
 const countLabel=filtered.length===products.length
  ?`${products.length} ${products.length===1?'product':'products'}`
  :`${filtered.length} of ${products.length} ${products.length===1?'product':'products'}`;
 const hasFilters=Boolean(categoryParam||subcategory||search.trim()||priceMin!==null||priceMax!==null||minDraft.trim()||maxDraft.trim());
 const selectCategory=(key:GroupKey|null)=>{
  setSearch('');
  if(!key){router.push('/shop',{scroll:false});return;}
  const group=GROUPS.find(item=>item.key===key);
  router.push('/shop?category='+encodeURIComponent(group?group.label:''),{scroll:false});
 };
 const selectAudience=(value:'men'|'women'|'')=>{
  setSearch('');
  const query=new URLSearchParams();
  query.set('category',categoryParam||'Footwear');
  if(value)query.set('audience',value);
  router.push('/shop?'+query.toString(),{scroll:false});
 };
 const selectSubcategory=(name:string)=>{
  setSearch('');
  const query=new URLSearchParams();
  if(categoryParam)query.set('category',categoryParam);
  if(audience&&groupKey(categoryParam)==='footwear')query.set('audience',audience);
  if(name)query.set('subcategory',name);
  router.push('/shop'+(query.toString()?'?'+query.toString():''),{scroll:false});
 };
 const clearFilters=()=>{
  setSearch('');
  setMinDraft('');
  setMaxDraft('');
  setPriceMin(null);
  setPriceMax(null);
  router.push('/shop',{scroll:false});
 };
 const applyPrice=(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault();
  const min=minDraft.trim()===''?null:Number(minDraft);
  const max=maxDraft.trim()===''?null:Number(maxDraft);
  setPriceMin(min!==null&&Number.isFinite(min)?Math.max(0,min):null);
  setPriceMax(max!==null&&Number.isFinite(max)?Math.max(0,max):null);
 };
 const closeFilters=useCallback(()=>{
  setFiltersOpen(false);
  window.requestAnimationFrame(()=>filterButtonRef.current?.focus());
 },[]);
 useEffect(()=>{
  if(!filtersOpen)return;
  const previous=document.body.style.overflow;
  document.body.style.overflow='hidden';
  const drawer=drawerRef.current;
  const focusFrame=window.requestAnimationFrame(()=>{
   drawer?.querySelector<HTMLButtonElement>('[data-drawer-close]')?.focus();
  });
  const onKey=(event:KeyboardEvent)=>{
   if(event.key==='Escape'){event.preventDefault();closeFilters();return;}
   if(event.key!=='Tab'||!drawer)return;
   const focusable=drawer.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),select:not([disabled]),a[href]');
   if(!focusable.length)return;
   const first=focusable[0],last=focusable[focusable.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  };
  window.addEventListener('keydown',onKey);
  return ()=>{
   window.cancelAnimationFrame(focusFrame);
   document.body.style.overflow=previous;
   window.removeEventListener('keydown',onKey);
  };
 },[filtersOpen,closeFilters]);
 const filterBody=<>
  <div className="ar-shop-filter-group">
   <h3>Category</h3>
   <button type="button" className="ar-shop-cat" aria-pressed={!categoryParam} onClick={()=>selectCategory(null)}><span>All Products</span><em>{products.length}</em></button>
   {categoryOptions.map(group=><button key={group.key} type="button" className="ar-shop-cat" aria-pressed={activeGroupKey===group.key} onClick={()=>selectCategory(group.key)}><span>{group.label}</span><em>{group.count}</em></button>)}
  </div>
  {showAudience&&<div className="ar-shop-filter-group">
   <h3>Audience</h3>
   <div className="ar-shop-audience" role="group" aria-label="Footwear audience">
    <button type="button" aria-pressed={!audience} onClick={()=>selectAudience('')}>All</button>
    <button type="button" aria-pressed={audience==='men'} onClick={()=>selectAudience('men')}>Men</button>
    <button type="button" aria-pressed={audience==='women'} onClick={()=>selectAudience('women')}>Women</button>
   </div>
  </div>}
  {subcategoryOptions.length>0&&<div className="ar-shop-filter-group">
   <h3>Subcategory</h3>
   <button type="button" className="ar-shop-subcat" aria-pressed={!subcategory} onClick={()=>selectSubcategory('')}><span>All {categoryParam}</span></button>
   {subcategoryOptions.map(([name,count])=><button key={name} type="button" className="ar-shop-subcat" aria-pressed={subcategory===name} onClick={()=>selectSubcategory(name)}><span>{name}</span><em>{count}</em></button>)}
  </div>}
  {priceBounds&&<form className="ar-shop-filter-group" onSubmit={applyPrice}>
   <h3>Price (PKR)</h3>
   <div className="ar-shop-price-row">
    <input type="number" inputMode="numeric" min={0} step={1} placeholder={String(priceBounds.min)} aria-label="Minimum price in PKR" value={minDraft} onChange={event=>setMinDraft(event.target.value)}/>
    <span aria-hidden="true">—</span>
    <input type="number" inputMode="numeric" min={0} step={1} placeholder={String(priceBounds.max)} aria-label="Maximum price in PKR" value={maxDraft} onChange={event=>setMaxDraft(event.target.value)}/>
   </div>
   <button type="submit" className="ar-shop-price-apply">Apply price</button>
   <p className="ar-shop-price-note">{`Rs. ${priceBounds.min.toLocaleString('en-PK')} – ${priceBounds.max.toLocaleString('en-PK')}`}</p>
  </form>}
  <div className="ar-shop-filter-note"><span aria-hidden="true">✦</span> All prices are in Pakistani Rupees.</div>
 </>;
 return <div className="ar-shop-page">
  <section className="ar-d1-width ar-luxe-collections-hero ar-shop-hero" aria-label="Shop the Alden Rovell collection">
   <div className="ar-luxe-collections-copy">
    <span className="ar-d1-eyebrow">ALDEN ROVELL / THE CURATED EDIT</span>
    <h1>Shop the <em>Collection.</em></h1>
    <p>Jewellery, footwear, watches and wellness essentials — curated for everyday elegance.</p>
    <span className="ar-luxe-collections-note">{products.length} {products.length===1?'PRODUCT':'PRODUCTS'} <span aria-hidden="true">✦</span> DELIVERED ACROSS PAKISTAN</span>
   </div>
   <div className="ar-luxe-collections-visual ar-catalog-banner">
    <div className="ar-catalog-banner-panel"><Image src="/products/catalog-chocolate-v1/p2e18917eb8b3-01.webp" fill unoptimized fetchPriority="high" loading="eager" sizes="(max-width:780px) 32vw, 18vw" alt="White textured flat slides"/></div>
    <div className="ar-catalog-banner-panel"><Image src="/products/catalog-chocolate-v1/p02-01.webp" fill unoptimized loading="eager" sizes="(max-width:780px) 32vw, 18vw" alt="Two silver-tone cross-wrap rings"/></div>
    <div className="ar-catalog-banner-panel"><Image src="/products/catalog-chocolate-v1/p8d5b6cf779d1-01.webp" fill unoptimized loading="eager" sizes="(max-width:780px) 32vw, 18vw" alt="Black and gold handheld massage gun"/></div>
   </div>
  </section>
  <section className="ar-d1-width ar-d1-policies ar-shop-policies" aria-label="Delivery, returns and checkout information">
   <div><Truck/><p><strong>1 Item Delivery <b>{formatPrice(getDeliveryFee(1, settings.shippingFeePkr))}</b></strong><small>Across Pakistan</small></p></div>
   <div><Truck/><p><strong>2+ Items <b>{getDeliveryFee(2, settings.shippingFeePkr)===0?'Free Delivery':formatPrice(getDeliveryFee(2, settings.shippingFeePkr))}</b></strong><small>Across Pakistan</small></p></div>
   <div><RefreshCcw/><p><strong>7 Day Returns</strong><small>For eligible requests</small></p></div>
   <div><ShieldCheck/><p><strong>Secure Shopping</strong><small>Cash on Delivery available</small></p></div>
  </section>
  <section className="ar-d1-width ar-shop-catalog" aria-labelledby="ar-shop-heading">
   <aside className="ar-shop-sidebar" aria-label="Product filters">
    <div className="ar-shop-filter-head">
     <strong>Filters</strong>
     <button type="button" className="ar-shop-clear" onClick={clearFilters} disabled={!hasFilters}>Clear filters</button>
    </div>
    {filterBody}
   </aside>
   <div className="ar-shop-main">
    <div className="ar-shop-head">
     <div>
      <span className="ar-d1-eyebrow">THE ALDEN ROVELL COLLECTION</span>
      <h2 id="ar-shop-heading">Shop All <em>Products</em></h2>
      <p className="ar-shop-count" aria-live="polite">{countLabel}</p>
     </div>
     <div className="ar-shop-controls">
      <button type="button" ref={filterButtonRef} className="ar-shop-filter-button" onClick={()=>setFiltersOpen(true)} aria-expanded={filtersOpen} aria-controls={filtersOpen?'ar-shop-filters':undefined}><SlidersHorizontal size={15} aria-hidden="true"/> Filters</button>
      <label className="ar-shop-sort"><span>Sort by</span><select value={sort} onChange={event=>setSort(event.target.value as SortValue)} aria-label="Sort products">{SORTS.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
     </div>
    </div>
    <div className="ar-shop-sticky-toolbar">
     <button type="button" ref={filterButtonRef} className="ar-shop-filter-button" onClick={()=>setFiltersOpen(true)} aria-expanded={filtersOpen} aria-controls={filtersOpen?'ar-shop-filters':undefined}><SlidersHorizontal size={15} aria-hidden="true"/> Filters</button>
     <label className="ar-shop-sort"><span>Sort by</span><select value={sort} onChange={event=>setSort(event.target.value as SortValue)} aria-label="Sort products">{SORTS.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
    </div>
    <div className="ar-shop-search-row">
     <div className="ar-shop-search">
      <Search size={16} aria-hidden="true"/>
      <input type="search" aria-label="Search products" placeholder="Search products" value={search} onChange={event=>setSearch(event.target.value)}/>
      {search&&<button type="button" aria-label="Clear search" onClick={()=>setSearch('')}><X size={14} aria-hidden="true"/></button>}
     </div>
    </div>
    {products.length===0?<div className="ar-shop-empty">
     <Search size={28} aria-hidden="true"/>
     <h2>No products available yet</h2>
     <p>The collection is being prepared. Please check back soon.</p>
    </div>:filtered.length?<div className="ar-shop-grid">{filtered.map(p=><article className="ar-shop-card" key={p.id}>
     <Link href={'/product/'+p.slug} className="ar-shop-card-media" aria-label={'View '+p.title}>
      <Image src={p.images[0]?.src||'/brand/mark-clean.png'} alt={p.images[0]?.alt||p.title} fill unoptimized sizes="(max-width:640px) 50vw,(max-width:1120px) 45vw,30vw" className="ar-shop-card-img"/>
     </Link>
     <div className="ar-shop-card-body">
      <span className="ar-shop-card-cat">{topCategory(p)}</span>
      <h3><Link href={'/product/'+p.slug}>{p.title}</Link></h3>
      <div className="ar-shop-card-foot">
       <b className="ar-shop-card-price">{formatPrice(p.pricePkr)}</b>
       <Link href={'/product/'+p.slug} className="ar-shop-card-cta">View Details <ArrowUpRight size={13} aria-hidden="true"/></Link>
      </div>
     </div>
    </article>)}</div>:<div className="ar-shop-empty">
     <Search size={28} aria-hidden="true"/>
     <h2>No products match these filters</h2>
     <p>Try a different category or widen the price range to see more of the collection.</p>
     <button type="button" className="ar-shop-empty-btn" onClick={clearFilters}>Clear filters</button>
    </div>}
   </div>
  </section>
  {filtersOpen&&<div className="ar-shop-drawer-layer">
   <button type="button" className="ar-shop-drawer-backdrop" onClick={closeFilters} aria-label="Close filters" tabIndex={-1}/>
   <div className="ar-shop-drawer" id="ar-shop-filters" ref={drawerRef} role="dialog" aria-modal="true" aria-labelledby="ar-shop-filters-title">
    <div className="ar-shop-drawer-head">
     <strong id="ar-shop-filters-title">Filters</strong>
     <div className="ar-shop-drawer-actions">
      <button type="button" className="ar-shop-clear" onClick={clearFilters} disabled={!hasFilters}>Clear filters</button>
      <button type="button" className="ar-shop-drawer-close" data-drawer-close onClick={closeFilters} aria-label="Close filters"><X size={18} aria-hidden="true"/></button>
     </div>
    </div>
    <div className="ar-shop-drawer-body">{filterBody}</div>
    <button type="button" className="ar-shop-drawer-apply" onClick={closeFilters}>View {filtered.length} {filtered.length===1?'product':'products'}</button>
   </div>
  </div>}
 </div>;
}
