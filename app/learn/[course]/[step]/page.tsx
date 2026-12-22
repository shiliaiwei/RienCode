import {auth} from "@/auth";
import {notFound} from "next/navigation";
import Link from "next/link";
import {catalog,trackFor,address,lessonId,practiceAddress} from "@/lib/path";
import {foundations} from "@/lib/foundations";
import ReadingMark from "@/components/ReadingMark";
import "../../../valley-home.css";

export default async function Lesson({params}:{params:Promise<{course:string;step:string}>}){
 const {course,step}=await params,t=trackFor(course),i=Number(step)-1;
 const rows=catalog(course),row=rows[i];
 if(!t||!row||String(i+1)!==step)notFound();
 const session=await auth(),id=lessonId(course,i);
 const custom=foundations.find(f=>"html-valley-"+f[0]===id);
 const [selector,rule]=row.example.split(" { ");
 const description=custom?.[4]??(course==="css"?
 "The selector "+selector+" targets elements with the class "+selector.slice(1)+". This rule sets "+rule.split(":")[0]+" to "+row.term+". Change the value in practice and compare the result.":
 course==="html"?"Look for the tag name after the opening angle bracket. Attributes describe the element, while text between paired tags becomes its content.":
 "Follow the example from left to right. Identify the values it uses and predict what changes when it runs. Use console.log() in practice to inspect a value.");
 return <main className="rc-home"><article className="reader syllabus">
 <ReadingMark id={id} owner={session?.user?.id}/>
 <Link href={"/courses/"+course}>{t.name} lessons</Link>
 <p>{row.group} · Lesson {step} of {rows.length}</p>
 <h1>{row.title}</h1>
 <p>{description}</p>
 <h2>Example</h2><pre><code>{custom?.[6]??row.example}</code></pre>
 <h2>Hands-on practice</h2>
 <p>{custom?.[5]??"Complete the missing part of the example, then check your answer."}</p>
 <Link className="practice-link" prefetch={false} href={practiceAddress(course,i)}>{session?.user?.id?"Open practice":"Sign in to practice"}</Link>
 <nav>{i>0&&<Link href={address(course,i-1)}>Previous lesson</Link>}
 {i+1<rows.length&&<Link href={address(course,i+1)}>Next lesson</Link>}</nav>
 </article></main>
}
