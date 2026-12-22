import {notFound} from "next/navigation";
import {catalog,trackFor} from "@/lib/path";
import {auth} from "@/auth";
import {CourseArt} from "@/components/Courses";
import Syllabus from "@/components/Syllabus";
import Link from "next/link";
import "../../valley-home.css";
export default async function Course({params}:{params:Promise<{course:string}>}){
 const {course}=await params;
 const t=trackFor(course);if(!t)notFound();
 const session=await auth();
 const list=catalog(course).map(({group,title})=>({group,title}));
 return <main className="rc-home"><div className="syllabus">
 <Link href="/#courses">All courses</Link>
 <header><div><h1>{t.name}</h1><p>{t.summary}</p></div><CourseArt track={t}/></header>
 <Syllabus course={course} rows={list} owner={session?.user?.id}/>
 </div></main>
}
