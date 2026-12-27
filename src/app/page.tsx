import type {Metadata} from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {ArrowUpRight,Truck,RefreshCcw,CreditCard,Gift} from 'lucide-react';
import {getProducts} from '@/lib/store';
import {FaqList} from '@/components/faq-list';
import './homepage-motion.css';
import {FeaturedHero,type FeaturedSlide} from '@/components/featured-hero';
import {SITE_URL,SITE_DESCRIPTION,homeStructuredData,serializeJsonLd} from '@/lib/seo';
import {canPurchase,watchCollectionDescription,type Product} from '@/lib/types';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:{absolute:'Alden Rovell | Curated Jewellery, Footwear & Massagers in Pakistan'},description:SITE_DESCRIPTION,alternates:{canonical:SITE_URL+'/'},openGraph:{title:'Alden Rovell | The Curated Collection',description:SITE_DESCRIPTION,url:SITE_URL+'/',images:[{url:SITE_URL+'/brand/landscape-cover.png',alt:'Alden Rovell'}]}};
type Cat={name:string;label:string;description:string;kind:'existing'|'planned';cover:string;audience?:'men'|'women'};
const collections:Cat[]=[
{name:'Massagers',label:'Massagers',description:'Wellness & relaxation',kind:'existing',cover:'/collection-covers/chocolate-v2/massagers.webp'},
{name:'Jewellery',label:'Jewellery',description:'Timeless accents',kind:'existing',cover:'/collection-covers/hero-heart-necklace-chocolate.webp'},
{name:'Footwear',label:"Men's Footwear",description:'Discover the selection',kind:'existing',cover:'/collection-covers/chocolate-v2/mens-footwear.webp',audience:'men'},
{name:'Footwear',label:"Women's Footwear",description:'Refined everyday styles',kind:'existing',cover:'/products/catalog-chocolate-v1/pmeowmeow-01.webp',audience:'women'},
{name:"Men's Watches",label:"Men's Watches",description:'Launching soon',kind:'planned',cover:'/collection-covers/hero-couple-watch-chocolate.webp'},
{name:"Women's Watches",label:"Women's Watches",description:'Launching soon',kind:'planned',cover:'/collection-covers/chocolate-v2/womens-watches.webp'},
{name:"Men's T-Shirts",label:"Men's T-Shirts",description:'Everyday streetwear',kind:'planned',cover:'/collection-covers/chocolate-v2/mens-tshirts.webp'},
{name:"Women's T-Shirts",label:"Women's T-Shirts",description:'Shop our T-shirts',kind:'existing',cover:'/collection-covers/chocolate-v2/womens-tshirts.webp'},
{name:"Women's Sweaters",label:"Women's Sweaters",description:'Explore the sweater collection',kind:'existing',cover:'https://vgwrvdgenovgegejsxbv.supabase.co/storage/v1/object/public/product-images/pgreyvneck26/39d4ecc5-4f5f-4bff-85f0-102b2e1d3ca0.webp'}
];
const category=(p:Product)=>p.category.split('/')[0].trim();
const featuredProducts:readonly {slug:string;title:string;description:string;alt:string;previewImage:string;heroImage?:string}[]=[
 {slug:'meowmeow-slippers',title:'MeowMeow Slippers',description:'Plush open-toe slippers for days at home.',alt:'Cream plush open-toe slippers',previewImage:'https://vgwrvdgenovgegejsxbv.supabase.co/storage/v1/object/public/product-images/pmeowmeow/27fd9acd-9f38-4ac7-9d75-0264c2b99e66.webp'},
 {slug:'mens-couple-watch-red-green-champagne',title:'Couple Watch',description:'Explore the three dial colours in our couple-style watch collection.',alt:'Two silver-tone watches with green dials on a chocolate background',heroImage:'/collection-covers/hero-couple-watch-chocolate.webp',previewImage:'https://vgwrvdgenovgegejsxbv.supabase.co/storage/v1/object/public/product-images/pcouplewatch26/56161d74-a610-49af-a611-9e31ffbfdc56.png'},
 {slug:'golden-heart-wings-pendant-necklace',title:'Heart & Wings Necklace',description:'A heart-and-wings pendant from the jewellery collection.',alt:'Golden heart and wings pendant necklace on a chocolate background',heroImage:'/collection-covers/hero-heart-necklace-chocolate.webp',previewImage:'https://vgwrvdgenovgegejsxbv.supabase.co/storage/v1/object/public/product-images/p07/147f3085-9b3e-441f-90a4-371673428412.png'}
] as const;
function getFeaturedSlides(products:Product[]):FeaturedSlide[]{
 const preview=process.env.VERCEL_ENV==='preview';
 return featuredProducts.flatMap(f=>{
   const product=products.find(p=>p.slug===f.slug&&canPurchase(p));
   const image=product?.images[0];
   if(!image&&!preview)return [];
   return [{title:f.title,description:f.description,href:(image?'':SITE_URL)+'/product/'+f.slug,image:f.heroImage??image?.src??f.previewImage,alt:f.heroImage?f.alt:(image?.alt??f.alt)}];
 });
}
export default async function Home(){
 const all=await getProducts();
 const products=all.filter(p=>p.published&&!('is_archived' in p&&p.is_archived)).filter(p=>p.images[0]?.src);
 const availableCollections=collections.filter(c=>c.kind==='existing'||products.some(p=>category(p)===c.name));
 const upcomingCollections=collections.filter(c=>!availableCollections.includes(c));
 const featured=getFeaturedSlides(products);
 return <div className="ar-d1-home">
  <span hidden data-ar-intro-finished/>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(homeStructuredData)}}/>
  {featured.length ? <FeaturedHero slides={featured}/> : <section className="ar-d1-hero ar-ring-hero" aria-label="Alden Rovell curated collection">
   <div className="ar-d1-hero-shell">
    <div className="ar-d1-hero-copy">
     <span className="ar-d1-eyebrow">THE ALDEN ROVELL COLLECTION</span>
     <h1>Elegance in<br/><em>the Details.</em></h1>
     <p>Explore our carefully selected jewellery, footwear, watches and everyday wellness essentials.</p>
     <div className="ar-luxe-hero-actions"><Link href="/shop" className="ar-d1-button">Shop Collection <ArrowUpRight size={19}/></Link><Link href="#ar-collections" className="ar-luxe-outline">Explore Categories</Link></div>
     <span className="ar-d1-smallnote">ALDEN ROVELL · THE CURATED EDIT</span>
    </div>
    <div className="ar-ring-hero-stage">
     <div className="ar-ring-hero-frame">
      <picture className="block">
       <source media="(min-width: 781px) and (min-resolution: 2dppx)" srcSet="/collection-covers/heart-ring-3840.webp" type="image/webp"/>
       <source media="(min-width: 781px)" srcSet="/collection-covers/heart-ring-1920.webp" type="image/webp"/>
       <Image src="/products/p03/p03-02-alternate.webp" alt="Silver-tone ring with two heart details" width={1050} height={1050} unoptimized loading="eager" fetchPriority="high" className="ar-ring-hero-art"/>
      </picture>
      <span className="ar-ring-glint ar-ring-glint-heart" aria-hidden="true"/>
      <span className="ar-ring-glint ar-ring-glint-band" aria-hidden="true"/>
     </div>
    </div>
   </div>
  </section>}
  <section className="ar-d1-width ar-d1-policies" aria-label="Store policies">
   <div><Truck/><p><strong>1 Item Delivery <b>Rs. 199</b></strong><small>Across Pakistan</small></p></div>
   <div><Truck/><p><strong>2+ Items <b>Free Delivery</b></strong><small>Across Pakistan</small></p></div>
   <div><RefreshCcw/><p><strong>7 Day Returns</strong><small>For eligible requests</small></p></div>
   <div><CreditCard/><p><strong>Cash on Delivery</strong><small>Convenient checkout</small></p></div>
  </section>
  <section id="ar-collections" className="ar-d1-width ar-d1-categories" aria-label="Shop our collections">
   <div className="ar-luxe-section-heading"><span className="ar-d1-eyebrow">CURATED FOR YOU</span><h2>Shop by <em>Category</em></h2><p>Explore the Alden Rovell collections.</p></div>
   <div className="ar-d1-category-grid ar-luxe-active-categories">{availableCollections.map(c=>{
     const description=c.name==="Men's Watches"||c.name==="Women's Watches"?watchCollectionDescription(products.filter(p=>category(p)===c.name)):c.description;
     return <Link href={'/shop?category='+encodeURIComponent(c.name)+(c.audience?'&audience='+c.audience:'')} key={c.label} className="ar-d1-category-card">
      <div className="ar-d1-category-image"><Image src={c.cover} fill unoptimized alt={c.label+' collection cover'} sizes="(max-width:700px) 46vw, 18vw" className="object-cover"/></div>
      <strong>{c.label} <ArrowUpRight size={14}/></strong><span>{description}</span>
     </Link>;
   })}</div>
   {upcomingCollections.length>0&&<div className="ar-luxe-coming-row" aria-label="Upcoming collections">{upcomingCollections.map(c=><div className="ar-luxe-coming-item" key={c.label}>
    <div className="ar-luxe-coming-image"><Image src={c.cover} fill unoptimized alt={c.label+' collection preview'} sizes="85px"/></div>
    <div><strong>{c.label}</strong><span>Coming soon</span></div>
   </div>)}</div>}
  </section>
  <section className="ar-d1-width ar-luxe-promise-band" aria-label="The Alden Rovell promise"><span><Gift size={25}/> THE ALDEN ROVELL PROMISE</span><strong>Curated style. Thoughtful service. Everyday luxury.</strong></section><section className="ar-d1-width ar-luxe-story"><div className="ar-luxe-story-copy"><span className="ar-d1-eyebrow">ABOUT ALDEN ROVELL</span><h2>Style, Quality &amp; <em>Everyday Luxury.</em></h2><p>From jewellery and footwear to wellness essentials, explore a carefully selected collection designed for everyday discoveries.</p><Link href="/about" className="ar-d1-button">Our Story <ArrowUpRight size={17}/></Link></div><div className="ar-luxe-story-art ar-story-brand-art"><Image src="/collection-covers/about-ivory-oxblood.webp" fill unoptimized alt="" className="ar-story-brand-fabric" sizes="(max-width:780px) 100vw,53vw"/><Image src="/brand/primary-header.png" width={2116} height={442} unoptimized alt="Alden Rovell" className="ar-story-brand-wordmark"/></div></section>
  <section className="ar-d1-width ar-d1-faq"><div><span className="ar-d1-eyebrow">GOOD TO KNOW</span><h2>Questions, <em>answered.</em></h2></div><FaqList compact/></section>
 </div>;
}