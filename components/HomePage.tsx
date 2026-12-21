import Link from "next/link";
import { ArrowRight, BookOpen, Braces, CheckCircle2, Code, Flame, GraduationCap, Languages, Monitor, Palette, Play, Smartphone, Sparkles, Target, Trophy, Zap } from "lucide-react";

const paths = [
  { icon: Code, tag: "START HERE", title: "HTML", kh: "រៀនបង្កើតទំព័រវេប", text: "Headings, text, links, images, tables, forms and media.", meta: "7 groups · about 60 lessons", color: "#E11D48" },
  { icon: Palette, tag: "MAKE IT BEAUTIFUL", title: "CSS", kh: "រៀនតុបតែងទំព័រវេប", text: "Color, layout, Flexbox, Grid, responsive design and animation.", meta: "8 groups · about 80 lessons", color: "#0B6DE0" },
  { icon: Braces, tag: "MAKE IT MOVE", title: "JavaScript", kh: "រៀនបង្កើតអន្តរកម្ម", text: "Functions, objects, arrays, DOM, events and async code.", meta: "9 groups · about 120 lessons", color: "#111827" },
];

export default function HomePage() {
  return (
    <main className="home">
      <header className="home-header">
        <Link href="/" aria-label="RienCode home"><img src="/logo-white.png" alt="RienCode" className="home-logo" /></Link>
        <nav className="home-nav"><a href="#paths">Paths</a><a href="#how">How it works</a><a href="#rewards">Rewards</a></nav>
        <span className="sp" />
        <span className="lang-pill"><Languages size={16} /> EN · ខ្មែរ</span>
        <Link className="btn btn-dark" href="/learn">Start learning</Link>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><Sparkles size={16} /> LEARN CODE STEP BY STEP</p>
          <h1>Learn <span className="red">HTML</span>, <span className="blue">CSS</span> and JavaScript.</h1>
          <p className="hero-kh">រៀនសរសេរកូដជាជំហានៗ ជាភាសាអង់គ្លេស និងខ្មែរ។</p>
          <p className="hero-text">Practice live on one screen. Read the lesson, write real code, see the result, earn XP and build your streak every day.</p>
          <div className="hero-actions">
            <Link className="btn btn-blue btn-lg" href="/learn"><Play size={19} /> Start Lesson 1</Link>
            <a className="btn btn-outline btn-lg" href="#paths">View learning paths <ArrowRight size={18} /></a>
          </div>
          <div className="hero-points">
            <span><CheckCircle2 size={17} /> No setup</span>
            <span><Monitor size={17} /> PC friendly</span>
            <span><Smartphone size={17} /> Works on phone</span>
          </div>
        </div>

        <div className="hero-card" aria-label="RienCode lesson preview">
          <div className="hero-card-bar"><span className="dot red-bg" /><span className="dot blue-bg" /><span className="dot dark-bg" /><b>Lesson 1 · HTML Introduction</b><span className="xp-pill">+10 XP</span></div>
          <div className="hero-code">
            <p><span className="ln">1</span><span className="tag">&lt;h1&gt;</span>Hello RienCode<span className="tag">&lt;/h1&gt;</span></p>
            <p><span className="ln">2</span><span className="tag">&lt;p&gt;</span>I learn HTML step by step.<span className="tag">&lt;/p&gt;</span></p>
            <p><span className="ln">3</span><span className="tag">&lt;button&gt;</span>Check answer<span className="tag">&lt;/button&gt;</span></p>
          </div>
          <div className="hero-preview"><small>LIVE PREVIEW</small><h2>Hello RienCode</h2><p>I learn HTML step by step.</p><span className="preview-btn">Check answer</span></div>
          <div className="hero-progress"><span><Target size={16} /> Daily goal</span><div className="progress-track"><i /></div><b>10 / 20 XP</b></div>
        </div>
      </section>

      <section className="stats">
        <div><BookOpen /><b>260+</b><span>planned lessons</span></div>
        <div><Zap /><b>1 screen</b><span>lesson · code · preview</span></div>
        <div><Languages /><b>2 languages</b><span>English and Khmer</span></div>
        <div><Trophy /><b>XP + badges</b><span>progress and rewards</span></div>
      </section>

      <section className="section" id="paths">
        <p className="eyebrow center"><GraduationCap size={16} /> LEARNING PATHS</p>
        <h2 className="section-title">Start simple. Build real websites.</h2>
        <p className="section-sub">HTML first, then CSS, then JavaScript. One clear path, no confusion.</p>
        <div className="path-grid">
          {paths.map((p) => (
            <article className="path-card" key={p.title}>
              <div className="path-icon" style={{ background: p.color }}><p.icon size={26} /></div>
              <small>{p.tag}</small><h3>{p.title}</h3><p className="path-kh">{p.kh}</p><p>{p.text}</p>
              <div className="path-meta">{p.meta}</div>
              <Link href="/learn">Start path <ArrowRight size={16} /></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="section how" id="how">
        <h2 className="section-title">How RienCode works</h2>
        <div className="steps">
          <div><span>1</span><BookOpen /><h3>Read</h3><p>Short lesson, clear steps, English and Khmer.</p></div>
          <div><span>2</span><Code /><h3>Code live</h3><p>Monaco editor like VS Code, with instant preview.</p></div>
          <div><span>3</span><Trophy /><h3>Earn rewards</h3><p>Check your answer, gain XP, keep your streak.</p></div>
        </div>
      </section>

      <section className="rewards" id="rewards">
        <div><p className="eyebrow light"><Flame size={16} /> DAILY PRACTICE</p><h2>Small practice every day.<br />Real progress every week.</h2><p>Track lessons done, XP, level, badges and streak in your profile.</p><Link className="btn btn-white btn-lg" href="/learn"><Play size={18} /> Practice now</Link></div>
        <div className="reward-cards">
          <div><Flame /><b>7 day streak</b><span>Keep going</span></div>
          <div><Trophy /><b>HTML badge</b><span>Finish the path</span></div>
          <div><Target /><b>Level up</b><span>Earn XP per lesson</span></div>
        </div>
      </section>

      <footer className="home-footer"><img src="/logo-white.png" alt="RienCode" /><p>Learn HTML, CSS and JavaScript step by step.</p><span>English · ខ្មែរ</span></footer>
    </main>
  );
}
