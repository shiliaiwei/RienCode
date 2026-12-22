import { NextResponse } from "next/server";
import { eq,sql,desc } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { progress } from "@/lib/db/schema";
import { assertSameOrigin, readJsonBody } from "@/lib/security";
import { correct,known } from "@/lib/assess";

export async function GET(){
 const uid=(await auth())?.user?.id;
 if(!uid)return NextResponse.json({saved:false},{status:401});
 if(!db)return NextResponse.json({saved:false,progress:[]});
 const rows=await db.select().from(progress).where(eq(progress.userId,uid)).orderBy(desc(progress.updatedAt));
 return NextResponse.json({saved:true,progress:rows},{headers:{"Cache-Control":"private, no-store"}})
}
export async function POST(req:Request){
 const csrf=assertSameOrigin(req);if(csrf)return csrf;
 const uid=(await auth())?.user?.id;
 if(!uid)return NextResponse.json({saved:false},{status:401});
 const body=await readJsonBody(req,100000);
 const id=String(body?.lessonId??""),action=String(body?.action??"");
 if(!body||body.owner!==uid||!known.has(id)||!["view","start","draft","hint","run","check"].includes(action))
 return NextResponse.json({saved:false},{status:400});
 const code=typeof body.savedCode==="string"?body.savedCode:null;
 if((action==="draft"||action==="check")&&(code===null||code.length>15000))return NextResponse.json({saved:false},{status:400});
 const passed=action==="check"&&correct(id,code!);
 if(!db)return NextResponse.json({saved:false,passed});
 const savedCode=action==="draft"||action==="check"?code:null;
 const startedAt=action==="view"?null:new Date();
 const views=Number(action==="view"),attempts=Number(action==="check"),runs=Number(action==="run"),hints=Number(action==="hint");
 const write=db.insert(progress).values({userId:uid,lessonId:id,views,attempts,runs,hints,savedCode,startedAt})
 .onConflictDoUpdate({target:[progress.userId,progress.lessonId],set:{
 views:sql`${progress.views} + ${views}`,attempts:sql`${progress.attempts} + ${attempts}`,runs:sql`${progress.runs} + ${runs}`,hints:sql`${progress.hints} + ${hints}`,
 ...(startedAt?{startedAt:sql`coalesce(${progress.startedAt},now())`}:{}),
 ...(savedCode!==null?{savedCode}:{}), updatedAt:new Date()
 }});
 if(!passed){await write;return NextResponse.json({saved:true,passed:false})}
 // Only the transaction that transitions this lesson to completed may award XP.
 const [,award]=await db.batch([write,db.execute(sql`
 WITH earned AS (
 UPDATE "progress" SET "completed"=true, "completedAt"=now(), "score"=100, "xpEarned"=10
 WHERE "userId"=${uid} AND "lessonId"=${id} AND "completed"=false RETURNING "userId"
 )
 UPDATE "user" SET "xp"="xp"+10,"level"=(("xp"+10)/100)+1
 WHERE "id" IN (SELECT "userId" FROM earned) RETURNING "id"`)]);
 return NextResponse.json({saved:true,passed:true,firstTime:award.rows.length>0})
}
