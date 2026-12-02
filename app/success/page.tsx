"use client";
import { Suspense } from "react";
import * as React from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";

const font = Bricolage_Grotesque({ subsets: ["latin"], weight: ["400", "500", "700", "800"] });

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [redirecting, setRedirecting] = React.useState(false);

  React.useEffect(() => {
    // Auto-redirect to home after 3 seconds
    const timer = setTimeout(() => {
      setRedirecting(true);
      window.location.href = "/";
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="content">
      <div className="card success">
        <div className="icon">✓</div>
        <h1>Space Claimed Successfully!</h1>
        <p>
          Your payment has been processed and your space is now live on the grid.
          {sessionId && (
            <span className="session">
              <br />
              <small>Payment ID: {sessionId}</small>
            </span>
          )}
        </p>
        <div className="actions">
          <Link href="/" className="btn primary">
            {redirecting ? "Redirecting..." : "View Your Space on the Grid"}
          </Link>
          <Link href="/how-it-works" className="btn secondary">
            Learn More
          </Link>
        </div>
        <p className="auto-redirect-text">Automatically redirecting in 3 seconds...</p>
      </div>
    </div>
  );
}

function SuccessLoading() {
  return (
    <div className="content">
      <div className="card loading">
        <div className="spinner" />
        <h1>Processing your payment...</h1>
        <p>Please wait while we confirm your space claim.</p>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <div className={font.className}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="page">
        <div className="top">
          <Link className="brand" href="/">
            <span className="logo" aria-hidden="true">
              {Array.from({ length: 100 }, (_, i) => (
                <i key={i} />
              ))}
            </span>
            onehundred
          </Link>
        </div>

        <Suspense fallback={<SuccessLoading />}>
          <SuccessContent />
        </Suspense>

        <footer>
          <span>© 2026 onehundred</span>
          <div className="links">
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/refunds">Refunds</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}

const css = `
:root{
  --paper:#E8ECE6;
  --cell:#F5F7F3;
  --ink:#101A14;
  --muted:#56645A;
  --line:#BFC9C1;
  --green:#1E7B4D;
  --green-deep:#145A37;
  box-sizing:border-box;
  padding-top:env(safe-area-inset-top,0px);
  padding-bottom:env(safe-area-inset-bottom,0px)
}
*,*::before,*::after{box-sizing:inherit}
html,body{margin:0;background:var(--paper);color:var(--ink);min-height:100vh}
a{color:inherit;text-decoration:none}
a:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.page{max-width:680px;margin:0 auto;padding:28px 20px 40px;min-height:100vh;display:flex;flex-direction:column}
.top{padding-bottom:18px;border-bottom:2px solid var(--ink);margin-bottom:40px}
.brand{display:flex;align-items:center;gap:12px;color:var(--ink);font-weight:700;font-size:22px;letter-spacing:-.02em}
.logo{width:32px;height:32px;display:grid;grid-template-columns:repeat(10,1fr);gap:1px}
.logo i{background:var(--green);display:block}

.content{flex:1;display:flex;align-items:center;justify-content:center;padding:40px 0}
.card{background:var(--cell);border:2px solid var(--ink);padding:clamp(32px,5vw,48px);text-align:center;max-width:480px}
.card h1{margin:0 0 16px;font-size:clamp(28px,5vw,42px);font-weight:800;letter-spacing:-.03em;line-height:1.1}
.card p{margin:0;font-size:clamp(15px,1.5vw,18px);line-height:1.6;color:var(--muted)}
.card .session{display:block;margin-top:12px}
.card .session small{font-size:12px;color:var(--muted);font-family:monospace}

.icon{font-size:clamp(48px,8vw,72px);margin-bottom:20px;line-height:1}
.success .icon{color:var(--green)}
.error .icon{color:#c41e3a}

.spinner{width:48px;height:48px;border:4px solid var(--line);border-top-color:var(--green);border-radius:50%;animation:spin 1s linear infinite;margin:0 auto 24px}
@keyframes spin{to{transform:rotate(360deg)}}

.actions{display:flex;flex-direction:column;gap:12px;margin-top:28px}
.btn{display:flex;align-items:center;justify-content:center;height:52px;padding:0 24px;font-weight:700;font-size:clamp(11px,1.2vw,14px);letter-spacing:.12em;text-transform:uppercase;border:2px solid var(--ink);transition:all .15s}
.btn.primary{background:var(--green);color:#fff;border-color:var(--green)}
.btn.primary:hover{background:var(--green-deep)}
.btn.secondary{background:transparent;color:var(--ink)}
.btn.secondary:hover{background:var(--ink);color:var(--paper)}
.auto-redirect-text{margin-top:16px;font-size:12px;color:var(--muted);text-align:center;animation:pulse 1.5s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:0.7}50%{opacity:1}}

footer{margin-top:auto;padding-top:18px;border-top:2px solid var(--ink);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;font-size:clamp(15px,1.5vw,18px);color:var(--muted)}
footer .links{display:flex;gap:16px}
footer a{text-decoration:underline;text-underline-offset:3px}
footer a:hover{color:var(--ink)}

@media(max-width:640px){
  .content{padding:20px 0}
  .card{padding:24px 16px}
  .actions{gap:8px}
  .btn{height:48px;font-size:12px}
}
`;
