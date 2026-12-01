import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";

export const metadata: Metadata = { title: "Refund Policy — onehundred" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

const font = Bricolage_Grotesque({ subsets: ["latin"], weight: ["400", "500", "700", "800"] });

type Section = { title: string; lead?: string; callout?: { bold: string; text: string }; items?: string[]; body?: string[] };

const sections: Section[] = [
  {
    title: "1. Your legal right to cancel",
    callout: {
      bold: "Your statutory rights are never reduced by this policy.",
      text: "If you buy as a consumer, the law where you live may let you cancel an online purchase within a set period, for example [CANCELLATION PERIOD, e.g. 14 days] in many regions. Where that right applies, it works as the law describes, including any exceptions the law allows.",
    },
  },
  {
    title: "2. When we will refund you",
    lead: "Beyond your legal rights, we will refund or correct a payment if:",
    items: [
      "you were charged twice for the same purchase;",
      "a payment was made without your authorisation;",
      "you paid but we were unable to publish your space and could not fix the problem quickly; or",
      "the law requires us to.",
    ],
  },
  {
    title: "3. When we won't refund you",
    body: [
      "A space is published the moment payment goes through, and each one is sold only once. For that reason, we do not refund purchases just because you changed your mind after publication, unless the law says otherwise.",
      "We also do not refund if we hide or remove a profile for breaking our Terms, for instance because it is illegal, misleading, abusive, infringing or unsafe.",
    ],
  },
  {
    title: "4. How to ask for a refund",
    body: [
      "Email [YOUR EMAIL] with your profile name, your space number, the email used to pay and your payment receipt number. Tell us briefly what went wrong; if you are using a legal right to cancel, you do not need to explain why. Never send card numbers. We may ask for extra details to confirm the purchase belongs to you.",
    ],
  },
  {
    title: "5. How refunds are paid",
    body: [
      "Approved refunds go back to the payment method you used, through [PAYMENT PROCESSOR]. Your bank or card provider decides how long it takes to arrive, which is outside our control. While a refund or dispute is open, your listing may be paused, and your space number stays reserved in our records.",
    ],
  },
];

const css = `
:root{--paper:#E8ECE6;--cell:#F5F7F3;--ink:#101A14;--muted:#56645A;--line:#BFC9C1;--green:#1E7B4D;
box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
*,*::before,*::after{box-sizing:inherit}
html,body{margin:0;background:var(--paper);color:var(--ink);overflow:auto}
a{color:inherit}
a:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.page{max-width:680px;margin:0 auto;padding:28px 20px 40px}
.top{display:flex;align-items:center;justify-content:space-between;padding-bottom:18px;border-bottom:2px solid var(--ink)}
.brand{display:flex;align-items:center;gap:12px;color:var(--ink);text-decoration:none;font-weight:700;font-size:22px;letter-spacing:-.02em}
.logo{width:32px;height:32px;display:grid;grid-template-columns:repeat(10,1fr);gap:1px}
.logo i{background:var(--green);display:block}
.nav{display:flex;gap:20px;align-items:center}
.nav a{font-size:clamp(15px,1.5vw,18px);letter-spacing:.08em;color:var(--muted);text-decoration:none;font-weight:500}
.nav a:hover{color:var(--green)}
@media(max-width:640px){.nav{display:none}}
.eyebrow{margin:44px 0 10px;font-size:10px;font-weight:700;letter-spacing:.22em;color:var(--green)}
h1{margin:0;font-size:clamp(42px,9vw,72px);font-weight:800;letter-spacing:-.04em;line-height:1}
.intro{margin:22px 0 28px;font-size:clamp(15px,1.5vw,18px);line-height:1.6;color:var(--muted);max-width:520px}
.meta{display:flex;flex-wrap:wrap;gap:6px 18px;padding:12px 0;border-top:2px solid var(--ink);border-bottom:2px solid var(--ink);font-size:10px;letter-spacing:.08em;color:var(--muted)}
section{padding:26px 0 10px;border-bottom:1px solid var(--line)}
section:first-of-type{margin-top:24px;border-top:2px solid var(--ink)}
h2{margin:0 0 12px;font-size:clamp(15px,1.5vw,18px);font-weight:600;color:var(--ink)}
section p{margin:0 0 16px;font-size:clamp(15px,1.5vw,18px);line-height:1.7;color:var(--muted)}
section ul{margin:0 0 16px;padding-left:18px}
section li{margin:0 0 9px;font-size:clamp(15px,1.5vw,18px);line-height:1.7;color:var(--muted)}
section li::marker{color:var(--green)}
.note{margin:0 0 16px;padding:12px 14px;border-left:3px solid var(--green);background:rgba(30,123,77,.1);font-size:clamp(15px,1.5vw,18px);line-height:1.7;color:var(--muted)}
.note b{color:var(--ink);font-weight:600}
footer{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:34px;padding-top:18px;border-top:2px solid var(--ink);font-size:clamp(15px,1.5vw,18px);color:var(--muted)}
footer a{color:var(--muted);text-decoration:underline}
`;

export default function RefundsPage() {
  return (
    <div className={font.className}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="page">
        <div className="top">
          <a className="brand" href="/">
            <span className="logo" aria-hidden="true">
              {Array.from({ length: 100 }, (_, i) => (
                <i key={i} />
              ))}
            </span>
            onehundred
          </a>
          <nav className="nav">
            <a href="/how-it-works">How it works</a>
            <a href="/terms">Terms</a>
            <a href="/privacy">Privacy</a>
            <a href="/">Grid</a>
          </nav>
        </div>

        <p className="eyebrow">PURCHASES</p>
        <h1>Refund Policy</h1>
        <p className="intro">
          Your space goes live as soon as you pay. Here is when you can get your money back and when you can&rsquo;t.
        </p>
        <div className="meta">
          <span>VERSION [YYYY-MM-DD]</span>
          <span>EFFECTIVE [DATE]</span>
          <span>ALL BUYERS</span>
        </div>

        {sections.map((s) => (
          <section key={s.title}>
            <h2>{s.title}</h2>
            {s.callout && (
              <div className="note">
                <b>{s.callout.bold}</b> {s.callout.text}
              </div>
            )}
            {s.lead && <p>{s.lead}</p>}
            {s.items && (
              <ul>
                {s.items.map((it, i) => (
                  <li key={i}>{it}</li>
                ))}
              </ul>
            )}
            {s.body?.map((p, i) => <p key={i}>{p}</p>)}
          </section>
        ))}

        <footer>
          <span>© 2026 onehundred</span>
        </footer>
      </div>
    </div>
  );
}
