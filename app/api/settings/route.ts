
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/auth"; import { db, hasDatabase } from "@/lib/db"; import { users } from "@/lib/db/schema";
const clean=(v:unknown,n:number)=>typeof v==="string"?v.trim().slice(0,n):undefined;
export async function POST(req:Request){
 const session=await auth(); const body=await req.json().catch(()=>({}));
 if(!session?.user?.id) return NextResponse.json({saved:false,reason:"signed-out"},{status:401});
 const patch:Record<string,unknown>={};
 const fields:[string,number][]=[["name",80],["username",40],["location",80],["summary",500],["socials",500],["interests",300],["skills",300],["toolstack",300],["certifications",500]];
 for(const [k,n] of fields){const v=clean(body[k],n); if(v!==undefined) patch[k]=v||null;}
 if(typeof body.isPublic==="boolean") patch.isPublic=body.isPublic;
 if(Object.keys(patch).length&&hasDatabase&&db) await db.update(users).set(patch).where(eq(users.id,session.user.id));
 return NextResponse.json({saved:true});
}
