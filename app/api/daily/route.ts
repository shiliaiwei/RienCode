
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { auth } from "@/auth"; import { db, hasDatabase } from "@/lib/db";
import { dailyPractice, users } from "@/lib/db/schema"; import { assertSameOrigin } from "@/lib/security";
export async function POST(req:Request){
 const csrf=assertSameOrigin(req); if(csrf) return csrf;
 const session=await auth();
 if(!session?.user?.id||!hasDatabase||!db) return NextResponse.json({saved:false},{status:401});
 const day=new Date().toISOString().slice(0,10);
 const [exist]=await db.select().from(dailyPractice).where(and(eq(dailyPractice.userId,session.user.id),eq(dailyPractice.day,day))).limit(1);
 if(exist?.completed) return NextResponse.json({saved:true,already:true});
 if(exist) await db.update(dailyPractice).set({completed:true,xpEarned:5}).where(eq(dailyPractice.id,exist.id));
 else await db.insert(dailyPractice).values({userId:session.user.id,day,completed:true,xpEarned:5});
 const [u]=await db.select().from(users).where(eq(users.id,session.user.id)).limit(1);
 if(u){ const xp=u.xp+5; await db.update(users).set({xp,level:Math.floor(xp/100)+1,streak:u.streak+1}).where(eq(users.id,u.id)); }
 return NextResponse.json({saved:true});
}
