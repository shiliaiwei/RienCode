import "./palace.css";

export default function Palace() {
  return (
    <main className="palace">
      <div className="arc" aria-hidden="true" />
      <div className="arc arc-glow" aria-hidden="true" />
      <div className="arc arc-rim" aria-hidden="true" />
      <span className="sign s1" aria-hidden="true">{"{"}</span>
      <span className="sign s2" aria-hidden="true">{"}"}</span>
      <span className="sign s3" aria-hidden="true">;</span>
      <span className="sign s4" aria-hidden="true">=</span>
      <span className="sign s5" aria-hidden="true">&lt;</span>
      <span className="sign s6" aria-hidden="true">&gt;</span>
      <header className="palace-bar">
        <span className="brand">R<span className="i-dot">i</span>enCode</span>
        <span className="meta">HTML · CSS · JavaScript</span>
      </header>
      <section className="palace-copy">
        <h1>Step into your<br />Code Palace</h1>
        <p>Small signs, a smooth and quiet place to wander.<br />Wonder first, and watch code come alive.</p>
      </section>
      <div className="sphere" aria-hidden="true">
        <span className="sphere-cap" />
        <span className="sphere-sign">&lt;/&gt;</span>
        <span className="sphere-mouth" />
      </div>
      <div className="reflection" aria-hidden="true" />
    </main>
  );
}
