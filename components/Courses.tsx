"use client";
import ProgrammingArt from "./ProgrammingArt";
import Link from "@/components/LearningLink";
import { tracks, catalog, type Track } from "@/lib/path";

export function CourseArt({ track }: { track: Track }) {
  return <div className="rc-course-scan" aria-hidden="true">
    <img src={"/lidar-course-"+track.symbol+".webp"} width={960} height={526} alt="" decoding="async" loading="lazy" draggable={false}/>
  </div>;
}

export default function Courses() {
  return <section className="rc-width rc-home-paths" id="courses" aria-labelledby="courses-heading">
    <div className="rc-course-intro"><h2 id="courses-heading">Courses</h2><ProgrammingArt mode="home" /></div>
    <div className="rc-home-paths-grid">{tracks.map(track=><Link href={"/courses/"+track.key} key={track.key} className="rc-path-card">
      <CourseArt track={track}/>
      <div className="rc-path-copy">
        <h3>{track.name}</h3><p>{track.summary}</p>
        <div><span>{catalog(track.key).length} lessons</span><strong>Learn</strong></div>
      </div>
    </Link>)}</div>
  </section>;
}
