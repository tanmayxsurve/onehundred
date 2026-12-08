"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { bricolageGrotesque } from "@/lib/fonts";
import { Logo } from "@/components/Logo";


const START_PRICE = 5;
const STEP = 5;
const pad = (n: number) => String(n).padStart(3, "0");

type Profile = { url: string; name: string; description: string; icon: string; email?: string };

function normalise(input: string): URL | null {
  const v = input.trim();
  if (!v) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    return u.hostname.includes(".") ? u : null;
  } catch {
    return null;
  }
}

export default function ClaimPage() {
  const [input, setInput] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [nextSpace, setNextSpace] = useState<number>(1);
  const [spacesLoading, setSpacesLoading] = useState(true);
  const [isSoldOut, setIsSoldOut] = useState(false);

  // Fetch the next available space on mount
  useEffect(() => {
    async function fetchNextSpace() {
      try {
        const response = await fetch('/api/spaces', { cache: 'no-store' });
        const data = await response.json();
        const spaces = Array.isArray(data) ? data : data.results || [];

        // Find first available space
        let foundAvailable = false;
        for (let i = 1; i <= 100; i++) {
          const space = spaces.find((s: any) => s.id === i);
          if (!space || space.status === 'available') {
            setNextSpace(i);
            foundAvailable = true;
            break;
          }
        }

        // If no available space found, mark as sold out
        if (!foundAvailable) {
          setIsSoldOut(true);
          setNextSpace(101); // Set to 101 to indicate sold out
        }
      } catch (error) {
        // Log only in development
        if (process.env.NODE_ENV === 'development') {
          console.error('Error fetching spaces:', error);
        }
        setNextSpace(1);
      } finally {
        setSpacesLoading(false);
      }
    }

    fetchNextSpace();
  }, []);

  const price = START_PRICE + (nextSpace - 1) * STEP;
  const nextPrice = price + STEP;

  async function build() {
    setError("");
    const u = normalise(input);
    if (!u) return setError("Enter a valid website, for example yourwebsite.com");
    setLoading(true);
    const host = u.hostname.replace(/^www\./, "");
    let p: Profile = {
      url: u.origin,
      name: host.split(".")[0].replace(/^./, (c) => c.toUpperCase()),
      description: "",
      icon: `${u.origin}/favicon.ico`,
    };
    try {
      const r = await fetch(`/api/preview?url=${encodeURIComponent(u.origin)}`);
      if (r.ok) p = { ...p, ...(await r.json()) };
    } catch {}
    setProfile(p);
    setLoading(false);
  }

  async function pay() {
    if (!profile) return;
    setError("");
    setPaying(true);
    try {
      const iconUrl = profile.icon || `${profile.url.startsWith('http') ? profile.url : 'https://' + profile.url}/favicon.ico`;

      // Call the checkout API to create Dodo payment session
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          space: pad(nextSpace),
          name: profile.name,
          url: profile.url,
          email: profile.email,
          price: price,
          icon: iconUrl,
          description: profile.description || '',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      // Redirect to Dodo checkout
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Error creating checkout session.");
      setPaying(false);
    }
  }

  const set = (k: keyof Profile) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setProfile((p) => (p ? { ...p, [k]: e.target.value } : p));

  const step = !profile ? 1 : 2;

  // If sold out, show sold out message
  if (isSoldOut) {
    return (
      <div className={bricolageGrotesque.className}>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="page">
          <div className="top">
            <Link className="brand" href="/">
              <Logo size={32} />
              onehundred
            </Link>
            <nav className="nav">
              <a href="/how-it-works">How it works</a>
              <a href="/terms">Terms</a>
              <a href="/">Grid</a>
            </nav>
          </div>

          <p className="eyebrow">ALL SPACES CLAIMED</p>
          <h1>Sold Out</h1>

          <div style={{ maxWidth: '600px', marginTop: '32px' }}>
            <p className="hint" style={{ marginBottom: '24px' }}>
              All 100 spaces have been claimed. Thank you for your interest in onehundred!
            </p>
            <Link href="/" className="cta" style={{ display: 'inline-flex', textDecoration: 'none', padding: '0 24px' }}>
              VIEW THE GRID <span aria-hidden="true">→</span>
            </Link>
          </div>

          <footer>
            <span>© 2026 onehundred</span>
          </footer>
        </div>
      </div>
    );
  }

  return (
    <div className={bricolageGrotesque.className}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="page">
        <div className="top">
          <Link className="brand" href="/">
            <Logo size={32} />
            onehundred
          </Link>
          <nav className="nav">
            <a href="/how-it-works">How it works</a>
            <a href="/terms">Terms</a>
            <a href="/">Grid</a>
          </nav>
        </div>

        <p className="eyebrow">CLAIM SPACE {pad(nextSpace)}</p>
        <h1>{profile ? "Review your profile" : "Showcase your SaaS"}</h1>

        <div className="stats">
          <div><small>SPACE</small><b>{pad(nextSpace)}</b></div>
          <div><small>YOU PAY ONCE</small><b>${price}</b></div>
          <div><small>NEXT SPACE</small><b className="g">${nextPrice}</b></div>
        </div>

        <ol className="steps">
          <li className={step >= 1 ? "on" : ""}><span>1</span>Website</li>
          <li className={step >= 2 ? "on" : ""}><span>2</span>Review</li>
          <li><span>3</span>Pay</li>
        </ol>

        <div className="cols">
          <div className="left">
            <label htmlFor="site">Your SaaS product</label>
            <p className="hint">Link to your product and we'll pull in your name, description, and logo. Edit anything you want.</p>
            <div className="row">
              <input
                id="site"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && build()}
                placeholder="yourwebsite.com"
                inputMode="url"
                autoComplete="url"
                spellCheck={false}
              />
              <button className="ghost" type="button" onClick={build} disabled={loading || !input.trim()}>
                {loading ? "READING…" : profile ? "REFRESH" : "BUILD MY PROFILE →"}
              </button>
            </div>

            {profile && (
              <div className="fields">
                <label htmlFor="name">Display name</label>
                <input id="name" value={profile.name} onChange={set("name")} maxLength={40} />
                <label htmlFor="desc">Short description</label>
                <textarea id="desc" rows={3} value={profile.description} onChange={set("description")} maxLength={160} />
                <p className="count">{profile.description.length}/160</p>

                <label className="chk">
                  <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                  <span>
                    I agree to the <a href="/terms" target="_blank">Terms of Service</a> and the{" "}
                    <a href="/refunds" target="_blank">Refund Policy</a>.
                  </span>
                </label>

                <button className="cta" type="button" onClick={pay} disabled={!agree || paying || !profile.name.trim() || spacesLoading}>
                  {paying ? "REDIRECTING…" : `CLAIM SPACE ${pad(nextSpace)} · PAY $${price}`} <span aria-hidden="true">→</span>
                </button>
              </div>
            )}
            {error && <p className="err" role="alert">{error}</p>}
          </div>

          <aside className="right" aria-label="Live preview">
            <h4>LIVE PREVIEW</h4>
            <div className="card">
              <div className="icon">
                {profile ? (
                  <img src={profile.icon} alt="" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
                ) : (
                  <span>{pad(nextSpace)}</span>
                )}
              </div>
              <p className="sp">SPACE {pad(nextSpace)}</p>
              <h3>{profile?.name || "Your name"}</h3>
              <p className="d">{profile?.description || "Your description will appear here once we read your site."}</p>
              <div className="meta">
                <span>{profile ? profile.url.replace(/^https?:\/\//, "") : "yourwebsite.com"}</span>
                <span>Lifetime</span>
              </div>
            </div>
          </aside>
        </div>

        <footer>
          <span>© 2026 onehundred</span>
        </footer>
      </div>
    </div>
  );
}

const css = `
:root{--paper:#E8ECE6;--cell:#F5F7F3;--ink:#101A14;--muted:#56645A;--line:#BFC9C1;--green:#1E7B4D;--green-deep:#145A37;
box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
*,*::before,*::after{box-sizing:inherit}
html,body{margin:0;background:var(--paper);color:var(--ink);overflow:auto}
a{color:inherit;text-decoration:none}
a:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.page{max-width:980px;margin:0 auto;padding:28px 20px 40px}
.top{display:flex;align-items:center;justify-content:space-between;padding-bottom:18px;border-bottom:2px solid var(--ink)}
.brand{display:flex;align-items:center;gap:12px;color:var(--ink);font-weight:700;font-size:22px;letter-spacing:-.02em}
.logo{width:32px;height:32px;display:grid;grid-template-columns:repeat(10,1fr);gap:1px}
.logo i{background:var(--green);display:block}
.nav{display:flex;gap:20px;align-items:center}
.nav a{font-size:clamp(15px,1.5vw,18px);letter-spacing:.08em;color:var(--muted);font-weight:500}
.nav a:hover{color:var(--green)}
@media(max-width:640px){.nav{display:none}}
.eyebrow{margin:40px 0 10px;font-size:10px;font-weight:700;letter-spacing:.22em;color:var(--green)}
h1{margin:0 0 26px;font-size:clamp(38px,8vw,68px);font-weight:800;letter-spacing:-.04em;line-height:1}
.stats{display:grid;grid-template-columns:repeat(3,1fr);border:2px solid var(--ink)}
.stats div{padding:14px 16px;border-right:2px solid var(--ink)}.stats div:last-child{border:0}
.stats small{display:block;font-size:9px;letter-spacing:.16em;color:var(--muted);margin-bottom:6px}
.stats b{font-size:18px;color:var(--ink);font-weight:700}.stats .g{color:var(--green)}
.steps{list-style:none;display:flex;gap:22px;margin:22px 0 28px;padding:0;font-size:11px;letter-spacing:.1em;color:var(--muted)}
.steps li{display:flex;align-items:center;gap:8px}.steps span{width:20px;height:20px;border:2px solid var(--ink);display:grid;place-items:center;font-size:10px}
.steps li.on{color:var(--ink)}.steps li.on span{border-color:var(--green);background:var(--green);color:#fff;font-weight:700}
.cols{display:grid;grid-template-columns:1fr 340px;gap:36px;align-items:start}
@media(max-width:860px){.cols{grid-template-columns:1fr}.right{order:-1}}
label{display:block;font-size:clamp(15px,1.5vw,18px);font-weight:600;color:var(--ink);margin:18px 0 6px}
.hint{margin:0 0 12px;font-size:clamp(15px,1.5vw,18px);color:var(--muted);line-height:1.5}
.row{display:flex;gap:10px;flex-wrap:wrap}
input[type=text],input:not([type]),textarea{width:100%;background:var(--cell);border:2px solid var(--ink);color:var(--ink);font:inherit;font-size:clamp(15px,1.5vw,18px);padding:14px 16px;resize:vertical}
.row input{flex:1;min-width:200px;width:auto}
input:focus-visible,textarea:focus-visible,button:focus-visible{outline:3px solid var(--green);outline-offset:2px}
::placeholder{color:var(--muted)}
button{font-weight:700;font-size:clamp(11px,1.2vw,14px);font-family:inherit;letter-spacing:.12em;cursor:pointer;border:2px solid var(--ink);background:transparent}
button:disabled{opacity:.45;cursor:not-allowed}
.ghost{color:var(--ink);padding:0 20px;height:50px}
.ghost:hover:not(:disabled){border-color:var(--green);color:var(--green)}
.cta{width:100%;margin-top:18px;height:52px;background:var(--green);border:0;color:#fff;display:flex;align-items:center;justify-content:center;gap:8px;font-weight:700;font-size:clamp(11px,1.2vw,14px);letter-spacing:.12em;text-transform:uppercase}
.cta:hover:not(:disabled){filter:brightness(0.95)}
.fields{margin-top:8px;padding-top:6px;border-top:2px solid var(--ink)}
.count{margin:4px 0 0;text-align:right;font-size:10px;color:var(--muted)}
.chk{display:flex;gap:10px;align-items:flex-start;font-weight:400;color:var(--muted);line-height:1.5;margin-top:14px;font-size:clamp(15px,1.5vw,18px)}
.chk input{margin-top:3px;accent-color:var(--green)}.chk a{color:var(--ink);text-decoration:underline}
.err{margin:14px 0 0;font-size:clamp(15px,1.5vw,18px);color:#c41e3a}
.right{position:sticky;top:20px}
.right h4{margin:0 0 10px;font-size:10px;letter-spacing:.24em;color:var(--muted);font-weight:600}
.card{border:2px solid var(--ink);background:var(--cell);padding:20px}
.icon{width:84px;height:84px;border:2px solid var(--ink);display:grid;place-items:center;background:#fff;overflow:hidden}
.icon img{width:56px;height:56px;object-fit:contain}.icon span{font-size:13px;color:var(--muted)}
.sp{margin:18px 0 6px;font-size:10px;font-weight:700;letter-spacing:.2em;color:var(--green)}
.card h3{margin:0 0 8px;font-size:28px;letter-spacing:-.03em;color:var(--ink);word-break:break-word;font-weight:800}
.d{margin:0 0 16px;font-size:clamp(15px,1.5vw,18px);line-height:1.55;color:var(--muted);word-break:break-word}
.meta{display:flex;justify-content:space-between;gap:10px;padding-top:12px;border-top:2px solid var(--ink);font-size:clamp(15px,1.5vw,18px);color:var(--muted)}
.meta span:first-child{color:var(--green);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
footer{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:44px;padding-top:18px;border-top:2px solid var(--ink);font-size:clamp(15px,1.5vw,18px);color:var(--muted)}
footer a{color:var(--muted);text-decoration:underline}
`;
