import '@/app/shop-page.css';
import {pageSeo} from '@/lib/seo';
import {Suspense} from 'react';
import {getProducts,getSettings} from '@/lib/store';
import {ShopExplorer} from '@/components/shop-explorer';
export const dynamic='force-dynamic';
export const metadata=pageSeo({title:'Shop Jewellery, Footwear & Massagers in Pakistan',description:'Explore Alden Rovell curated jewellery, footwear and wellness collections in Pakistan. Shop premium finds with free delivery on 2+ items.',path:'/shop'});
export default async function Shop(){
 const [products,settings]=await Promise.all([getProducts(),getSettings()]);
 return <Suspense fallback={<div className="container standard-page"><p>Loading collections…</p></div>}><ShopExplorer products={products.filter(p=>p.published)} settings={settings}/></Suspense>;
}
