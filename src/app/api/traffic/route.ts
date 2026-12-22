import {NextResponse} from 'next/server';
import {adminDb} from '@/lib/store';
export async function POST(req:Request){
 if(process.env.VERCEL_ENV!=='production')return new Response(null,{status:204});
 const origin=req.headers.get('origin');
 if(!origin||origin!==new URL(req.url).origin)return new Response(null,{status:403});
 const size=Number(req.headers.get('content-length')||0);
 if(size>2)return new Response(null,{status:400});
 const value=await req.text();
 if(!/^(?:[1-9]|1[0-5])$/.test(value))return new Response(null,{status:400});
 const db=adminDb();if(!db)return new Response(null,{status:503});
 const {error}=await db.rpc('record_store_traffic',{p_bits:Number(value)});
 return error?NextResponse.json({error:'Traffic recording unavailable'},{status:503}):new Response(null,{status:204});
}
