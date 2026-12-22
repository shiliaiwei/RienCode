
import { NextResponse } from "next/server";
import { and, eq, ne, sql } from "drizzle-orm";
import { auth } from "@/auth"; import { db, hasDatabase } from "@/lib/db"; import { users } from "@/lib/db/schema"; import { assertSameOrigin, readJsonBody } from "@/lib/security";
const clean=(v:unknown,n:number)=>typeof v==="string"?v.trim().slice(0,n):undefined;
export async function POST(req:Request){
 const csrf=assertSameOrigin(req); if(csrf) return csrf; const session=await auth(); const body=await readJsonBody(req); if(!body) return NextResponse.json({saved:false},{status:400});
 if(!session?.user?.id) return NextResponse.json({saved:false,reason:"signed-out"},{status:401});
 const patch:Record<string,unknown>={};
 const fields:[string,number][]=[["name",80],["username",40],["location",80],["summary",500],["socials",500],["interests",300],["skills",300],["toolstack",300],["certifications",500]];
 for(const [k,n] of fields){const v=clean(body[k],n); if(v!==undefined){ if(k==="username"&&v&&!/^[a-zA-Z0-9_-]{3,40}$/.test(v)) return NextResponse.json({saved:false},{status:400}); patch[k]=v||null;}}
 if(typeof body.isPublic==="boolean") patch.isPublic=body.isPublic;
 if(typeof patch.username==="string"&&patch.username&&hasDatabase&&db){const [taken]=await db.select({id:users.id}).from(users).where(and(sql`lower(${users.username}) = ${patch.username.toLowerCase()}`,ne(users.id,session.user.id))).limit(1); if(taken) return NextResponse.json({saved:false,reason:"username-taken"},{status:409});}
 if(Object.keys(patch).length&&hasDatabase&&db) await db.update(users).set(patch).where(eq(users.id,session.user.id));
 return NextResponse.json({saved:true,username:patch.username});
}
