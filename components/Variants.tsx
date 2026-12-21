const Meta = ({ n, name, light }: { n: string; name: string; light?: boolean }) => (
  <div className="v-meta" style={light ? { color: "#fff" } : undefined}>
    <span>RienCode<span className="dot">.</span></span>
    <span>Site {n} / 20 · {name}</span>
  </div>
);
const L = ({ src }: { src: string }) => <img className="logo" src={`/logos/${src}.svg`} alt="" />;

export default function Variant({ site }: { site: string }) {
  switch (site) {
    case "site04": return (<div className="v v04"><Meta n="04" name="CSS Winner" />
      <h1>The signs take<br />the podium.</h1><p className="sub">Every great page starts with a small winner.</p>
      <div className="podium">
        <div className="pod"><div className="sign">{"{ }"}</div><div className="block">2</div></div>
        <div className="pod"><div className="cup" /><div className="sign">{"< >"}</div><div className="block">1</div></div>
        <div className="pod"><div className="sign">{"; ="}</div><div className="block">3</div></div>
      </div></div>);
    case "site05": return (<div className="v v05"><Meta n="05" name="Design Nominees" />
      <div className="ballot"><h1>Vote with<br />your wonder.</h1>
        {[["< >", "html5", "The opener"], ["{ }", "css3", "The dresser"], ["; =", "javascript", "The mover"]].map(([s, l, t]) => (
          <div className="row" key={s}><span className="box">✓</span><span style={{ fontSize: 44 }}>{s}</span><L src={l} /><span>{t}</span></div>))}
        <div className="stamp">NOMINATED</div></div></div>);
    case "site06": return (<div className="v v06"><Meta n="06" name="SaaS Landing Page" />
      <aside className="side"><b>Wonderboard</b><span>Signs</span><span>Pages</span><span>Play</span><span>XP</span></aside>
      <main><h1>Your curiosity,<br />measured in signs.</h1>
        <div className="kpis">{[["< >", "Tags opened"], ["{ }", "Styles tried"], ["; =", "Moves made"]].map(([s, t]) => (
          <div className="kpi" key={s}><b>{s}</b><span>{t}</span></div>))}</div>
        <div className="chart">{[38, 62, 48, 84, 70, 96].map((h, i) => (
          <div className="bar" key={i} style={{ height: `${h}%`, opacity: 0.45 + i * 0.11 }}><i>{["<", ">", "{", "}", ";", "="][i]}</i></div>))}</div>
      </main></div>);
    case "site07": return (<div className="v v07"><Meta n="07" name="Best Website Gallery" light />
      <h1>The museum of small signs.</h1>
      <div className="frames">{[["< >", "html5", "Exhibit 01 · Structure"], ["{ }", "css3", "Exhibit 02 · Beauty"], ["; =", "javascript", "Exhibit 03 · Motion"]].map(([s, l, t]) => (
        <div className="frame" key={s}><div className="sign">{s}</div><L src={l} /><p>{t}</p></div>))}</div>
      <div className="plaque">PLEASE TOUCH THE ART · RIENCODE COLLECTION</div></div>);
    case "site08": return (<div className="v v08"><Meta n="08" name="Muzli" />
      <h1>Fresh signs, daily.</h1><div className="masonry">
        {[["< >", "#DBEAFE", 210, "A tag is a door."], ["{ }", "#111827", 300, "Curly means together."], [";", "#EFF6FF", 170, "A pause with power."], ["=", "#0B6DE0", 260, "This becomes that."], ["/", "#F1F5F9", 190, "The closing whisper."], ["( )", "#BFDBFE", 280, "A hug for actions."], ["#", "#E2E8F0", 200, "Name it. Find it."], [".", "#DBEAFE", 160, "Small dot, big class."]].map(([s, bg, h, t]) => (
          <div className="mcard" key={s as string} style={{ background: bg as string, height: h as number, color: bg === "#111827" || bg === "#0B6DE0" ? "#fff" : "#111827" }}>
            <span className="s">{s}</span><p>{t}</p></div>))}</div></div>);
    case "site09": return (<div className="v v09"><Meta n="09" name="Page Flows" />
      <h1>Follow one sign<br />on its journey.</h1>
      <div className="flow">{[["<", "Open"], ["h1", "Name"], [">", "Show"], ["{ }", "Dress"], [";", "Move"]].map(([s, t], i) => (
        <>{i > 0 && <div className="link" key={`l${i}`} />}<div className="node" key={s}><span><span className="s">{s}</span>{t}</span></div></>))}</div>
      <p className="foot">Five tiny stops. One living page at the end of the road.</p></div>);
    case "site10": return (<div className="v v10"><Meta n="10" name="Designspiration" />
      <h1>A board full<br />of beginnings.</h1><div className="board">
        {([["< >", "Structure first", 0, 10, -4, "#fff"], ["{ }", "Color and space", 330, 90, 3, "#DBEAFE"], ["; =", "Make it move", 660, 0, -2, "#111827"], ["( )", "Call the action", 180, 300, 2, "#fff"], ["/", "Close with care", 560, 320, -3, "#EFF6FF"], ["# .", "Name everything", 920, 260, 4, "#0B6DE0"]] as const).map(([s, t, x, y, r, bg]) => (
          <div className="pin" key={s} style={{ left: x, top: y, transform: `rotate(${r}deg)`, background: bg, color: bg === "#111827" || bg === "#0B6DE0" ? "#fff" : "#111827" }}>
            <span className="s">{s}</span><p>{t}</p></div>))}</div></div>);
    case "site11": return (<div className="v v11"><Meta n="11" name="Curated" />
      <h1>Take a sign<br />off the shelf.</h1>
      <div className="shelf">{([["< > HTML", "#0B6DE0", 340], ["{ } CSS", "#111827", 400], ["; = JS", "#2563EB", 310], ["( ) CALL", "#60A5FA", 360], ["# NAME", "#1E3A8A", 290], [". CLASS", "#93C5FD", 330], ["/ CLOSE", "#374151", 270]] as const).map(([t, bg, h]) => (
        <div className="spine" key={t} style={{ background: bg, height: h, color: bg === "#93C5FD" ? "#111827" : "#fff" }}>{t}</div>))}</div>
      <p className="foot">A small library. Every spine opens a world.</p></div>);
    case "site12": return (<div className="v v12"><Meta n="12" name="Pttrns" light />
      <h1>Signs that live<br />in your pocket.</h1>
      <div className="phones">{[["< >", "html5", "Build the bones"], ["{ }", "css3", "Paint the skin"], ["; =", "javascript", "Teach it to dance"]].map(([s, l, t]) => (
        <div className="phone" key={s}><div className="notch" /><span className="s">{s}</span><L src={l} /><p>{t}</p></div>))}</div></div>);
    case "site13": return (<div className="v v13"><Meta n="13" name="Collect UI" />
      <h1>Collect the signs.</h1><div className="tiles">
        {([["< >", "Open and close", "#DBEAFE", ""], ["{ }", "Group the style", "#111827", ""], ["; =", "End, then act", "#0B6DE0", "wide"], ["( )", "Hold the action", "#EFF6FF", ""], ["#", "One true name", "#F1F5F9", ""], [".", "A family name", "#BFDBFE", ""], ["/", "Say goodbye", "#E2E8F0", ""]] as const).map(([s, t, bg, w]) => (
          <div className={`tile ${w}`} key={s} style={{ background: bg, color: bg === "#111827" || bg === "#0B6DE0" ? "#fff" : "#111827" }}>
            <span className="s">{s}</span><p>{t}</p></div>))}</div></div>);
    case "site14": return (<div className="v v14"><Meta n="14" name="CSS Design Awards" />
      <div><div className="rosette"><span className="s">{"</>"}</span></div>
        <div className="ribbons"><i /><i /></div>
        <h1>Best small sign<br />of the day.</h1></div></div>);
    case "site15": return (<div className="v v15"><Meta n="15" name="One Page Love" light />
      <div><h1>ONE<br />PAGE.<br />ALL<br />SIGNS.</h1><div className="signs">{"< > { } ; ="}</div></div>
      <div className="vert">RIENCODE · WONDER FIRST · EST. TODAY</div></div>);
    case "site16": return (<div className="v v16"><Meta n="16" name="Dark Mode Design" light />
      <div className="moon" /><div className="stars">{Array.from({ length: 40 }).map((_, i) => (
        <i key={i} style={{ left: `${(i * 173) % 96}%`, top: `${(i * 97) % 70}%`, opacity: 0.3 + (i % 5) * 0.15 }} />))}</div>
      <h1>Signs glow<br />after dark.</h1>
      <div className="glow"><div>{"< >"}</div><div>{"{ }"}</div><div>{"; ="}</div></div>
      <p className="foot">The page sleeps. The signs keep dreaming in blue.</p></div>);
    case "site17": return (<div className="v v17"><Meta n="17" name="Bento Grids" />
      <h1>A lunchbox<br />of signs.</h1><div className="bento">
        <div className="bcell big"><span className="s">{"</>"}</span><p>The main dish: build a page.</p></div>
        <div className="bcell blue"><span className="s">{"{ }"}</span><p>Style sauce</p></div>
        <div className="bcell"><L src="html5" /><p>HTML bones</p></div>
        <div className="bcell"><L src="css3" /><p>CSS color</p></div>
        <div className="bcell"><span className="s">;</span><p>A tiny pause</p></div>
        <div className="bcell"><L src="javascript" /><p>JS motion</p></div>
        <div className="bcell blue"><span className="s">=</span><p>This is that</p></div>
      </div></div>);
    case "site18": return (<div className="v v18"><Meta n="18" name="404s Design" />
      <div className="big">4<span>{"</>"}</span>4</div>
      <h1>This sign wandered off.</h1><p>Good. Wandering is how learning starts.</p>
      <div className="signpost"><div>{"< >"} this way to structure</div><div>{"{ }"} that way to beauty</div></div></div>);
    case "site19": return (<div className="v v19"><Meta n="19" name="Navbar Gallery" />
      <h1>Every door<br />needs a sign.</h1>
      {([["RienCode", "Signs · Pages · Play", "", "< >"], ["RIENCODE", "HTML CSS JavaScript", "dark", "{ }"], ["Rien·Code", "Wonder · Build · See", "blue", "; ="], ["RienCode", "Open · Dress · Move", "pill", "( )"]] as const).map(([b, links, cls, s]) => (
        <div className={`navspec ${cls}`} key={b + s}><span className="brand">{b}</span><span className="links">{links.split(" · ").map(x => <span key={x}>{x}</span>)}</span><span className="sign">{s}</span></div>))}</div>);
    case "site20": return (<div className="v v20"><Meta n="20" name="Landingfolio" />
      <h1>The index of wonder.</h1>
      {([["01", "Structure", "HTML · the bones", "< >"], ["02", "Beauty", "CSS · the skin", "{ }"], ["03", "Motion", "JavaScript · the dance", "; ="], ["04", "You", "The next page maker", "</>"]] as const).map(([n, t, tag, s]) => (
        <div className="idx" key={n}><span className="n">{n}</span><span>{t}</span><span className="tag">{tag}</span><span className="s">{s}</span></div>))}</div>);
    default: return <div className="v"><h1>Not found</h1></div>;
  }
}
