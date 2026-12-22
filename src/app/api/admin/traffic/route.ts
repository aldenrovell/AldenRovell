import {NextResponse} from 'next/server';
import {staff} from '@/lib/permissions';
export async function GET(req:Request){
 const a=await staff(req);if(!a||a.role!=='owner')return NextResponse.json({error:'Owner access required'},{status:403});
 const {data,error}=await a.db.rpc('read_store_traffic');
 if(error)return NextResponse.json({error:'Traffic data unavailable'},{status:503});
 return NextResponse.json(data,{headers:{'Cache-Control':'no-store'}});
}
