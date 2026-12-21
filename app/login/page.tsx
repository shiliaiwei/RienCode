import "./login.css";
import { signIn } from "@/auth";
export default function LoginPage() {
  return <main className="login-page"><div className="arc" aria-hidden="true" />
    <section className="login-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-dark-transparent.png" alt="RienCode" width={1167} height={217} />
      <h1>Welcome back<br />to the Palace</h1>
      <p>Learn free without login.<br />Sign in only to save progress, XP and rewards.</p>
      <form action={async () => { "use server"; await signIn("google", { redirectTo: "/profile" }); }}>
        <button type="submit">Continue with Google</button>
      </form>
      <form action={async () => { "use server"; await signIn("github", { redirectTo: "/profile" }); }} style={{ marginTop: 12 }}>
        <button className="ghost" type="submit">Continue with GitHub</button>
      </form>
      <div className="login-sphere" aria-hidden="true">&lt;/&gt;</div>
      <p className="login-note">Courses stay public. No login wall.</p>
    </section></main>;
}
