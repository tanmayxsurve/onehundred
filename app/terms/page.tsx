import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";

export const metadata: Metadata = { title: "Terms of Service — onehundred" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

const font = Bricolage_Grotesque({ subsets: ["latin"], weight: ["400", "500", "700", "800"] });

const sections: { title: string; body: string[]; note?: string }[] = [
  {
    title: "1. Who we are",
    body: [
      "onehundred is run by [YOUR FULL NAME / COMPANY], based at [YOUR ADDRESS, COUNTRY]. For support or legal questions, write to [YOUR EMAIL].",
    ],
  },
  {
    title: "2. Who can buy",
    body: [
      "Anyone may buy a space, whether for themselves or for a project, brand or company they represent. You must be old enough to enter a contract where you live, and you must be allowed to use the name, link and any other material you submit. Everything you provide must be truthful and must not pretend to be someone else.",
    ],
  },
  {
    title: "3. What you are buying",
    body: [
      "A purchase gives you one numbered space in a public grid of 100. Spaces are sold one after another, so you always buy the next open number and cannot choose a different one. A space cannot be handed to someone else unless we agree in writing.",
      "Your profile is placed in the grid once payment is confirmed. We may hide or delete a profile that is illegal, deceptive, abusive, infringing, harmful, or that puts people or the service at risk.",
    ],
  },
  {
    title: "4. Pricing and payment",
    body: [
      "The price shown for the next space is the full amount you pay, in US dollars. The price goes up by $[STEP] with each space sold, and we will never charge more than the price shown at checkout.",
      "Payments are handled by [PAYMENT PROCESSOR]. Any applicable taxes are shown at checkout or on your receipt.",
    ],
  },
  {
    title: "5. What \"lifetime\" means",
    body: [
      "You pay once and keep your space for as long as onehundred operates. This is not a promise that the site will run forever or for a minimum number of years. If we ever shut down or change the service, we will do so for good operational, legal, security or business reasons.",
    ],
  },
  {
    title: "6. Cancellations and refunds",
    body: [
      "Your legal rights as a consumer are not affected by these terms. Where the law gives you a right to cancel an online purchase, for example a cooling-off period, that right still applies. Double charges, unauthorised charges and purchases that fail to go live are covered in our",
    ],
    note: "Mandatory consumer rights remain unaffected.",
  },
  {
    title: "7. Your content",
    body: [
      "You keep ownership of everything you submit. By submitting it, you give us a free, worldwide, non-exclusive licence to store, resize, display and otherwise process it so we can run and promote the grid. You confirm you have the right to give us that licence.",
    ],
  },
  {
    title: "8. Availability and updates",
    body: [
      "We work to keep the site online, but we cannot promise it will never be interrupted. We may carry out maintenance or make technical and security changes. If we change these terms in a meaningful way, the new version applies to future purchases only, and each purchase is tied to the version you accepted.",
    ],
  },
  {
    title: "9. Limits on liability",
    body: [
      "The service is provided as it is and as it is available. As far as the law allows, we are not responsible for indirect losses, lost profits, missed opportunities or the content of third-party websites that profiles link to. Nothing in these terms limits liability that cannot be limited by law.",
    ],
  },
  {
    title: "10. Governing law and contact",
    body: [
      "These terms follow the laws of [COUNTRY / REGION], without removing any mandatory protections you have where you live. If something goes wrong, please email [YOUR EMAIL] first so we can try to sort it out before any formal dispute.",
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
section{padding:26px 0 8px;border-bottom:1px solid var(--line)}
section:first-of-type{margin-top:24px;border-top:2px solid var(--ink)}
h2{margin:0 0 12px;font-size:clamp(15px,1.5vw,18px);font-weight:600;color:var(--ink)}
section p{margin:0 0 16px;font-size:clamp(15px,1.5vw,18px);line-height:1.7;color:var(--muted)}
.note{margin:0 0 16px;padding:12px 14px;border-left:3px solid var(--green);background:rgba(30,123,77,.1);font-size:clamp(15px,1.5vw,18px);line-height:1.7;color:var(--muted)}
.note b{color:var(--ink);font-weight:600}
.note a{color:var(--ink);text-decoration:underline}
footer{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:34px;padding-top:18px;border-top:2px solid var(--ink);font-size:clamp(15px,1.5vw,18px);color:var(--muted)}
footer a{color:var(--muted);text-decoration:underline}
`;

export default function TermsPage() {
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
            <a href="/privacy">Privacy</a>
            <a href="/refunds">Refunds</a>
            <a href="/">Grid</a>
          </nav>
        </div>

        <p className="eyebrow">PURCHASE TERMS</p>
        <h1>Terms of Service</h1>
        <p className="intro">
          The rules for buying a space on onehundred. Please read them before you pay.
        </p>
        <div className="meta">
          <span>VERSION [YYYY-MM-DD]</span>
          <span>EFFECTIVE [DATE]</span>
          <span>ENGLISH</span>
        </div>

        {sections.map((s) => (
          <section key={s.title}>
            <h2>{s.title}</h2>
            {s.note && (
              <div className="note">
                <b>{s.note}</b> {s.body[0]} <a href="/refunds">Refund Policy</a>.
              </div>
            )}
            {!s.note && s.body.map((p, i) => <p key={i}>{p}</p>)}
          </section>
        ))}

        <footer>
          <span>© 2026 onehundred</span>
        </footer>
      </div>
    </div>
  );
}
