import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";

export const metadata: Metadata = { title: "Privacy Policy — onehundred" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

const font = Bricolage_Grotesque({ subsets: ["latin"], weight: ["400", "500", "700", "800"] });

type Section = { title: string; intro?: string; items?: string[]; body?: string[] };

const sections: Section[] = [
  {
    title: "1. Who is responsible",
    body: [
      "onehundred is operated by [YOUR FULL NAME / COMPANY], [YOUR ADDRESS, COUNTRY]. We decide how your data is used. Questions about privacy go to [YOUR EMAIL].",
    ],
  },
  {
    title: "2. What we collect",
    items: [
      "Profile details you submit: display name, website address, description, icon and any other fields you add. These are shown publicly.",
      "Purchase details: your email, the space and price you bought, the time you accepted our terms, and payment references from [PAYMENT PROCESSOR]. We never see or store your full card number.",
      "Technical details: IP address, browser and device type, timestamps and error logs, used to keep the site secure and working.",
      "Usage statistics: [DESCRIBE YOUR ANALYTICS, e.g. aggregated page views and referrals, and whether cookies are used].",
    ],
  },
  {
    title: "3. Why we use it",
    items: [
      "To reserve your space, take payment, publish your profile and support you afterwards.",
      "To meet tax, accounting and other legal duties.",
      "To protect the site, stop fraud and abuse, fix problems and understand how the service performs.",
      "To establish, exercise or defend legal claims.",
    ],
  },
  {
    title: "4. What is public",
    body: [
      "Anything you put in your profile is visible to everyone, so only submit what you are happy to show. Your email, billing details, terms acceptance record and payment references are kept private and never shown on your profile.",
    ],
  },
  {
    title: "5. Who we share it with",
    body: [
      "We rely on trusted companies to run the service, including [PAYMENT PROCESSOR] for payments, [HOSTING PROVIDER] for hosting, [DATABASE PROVIDER] for storing data and [ANALYTICS PROVIDER] for statistics. They handle data only for these purposes and under their own terms and safeguards. We do not sell your personal data.",
    ],
  },
  {
    title: "6. Data leaving your region",
    body: [
      "Some of these companies may handle data outside the country or region where you live. When that happens, we make sure a lawful protection is in place, such as an official adequacy decision or standard contractual clauses. [ADJUST TO YOUR SETUP.]",
    ],
  },
  {
    title: "7. How long we keep it",
    body: [
      "Unfinished or cancelled purchase data is removed or anonymised shortly after it stops being needed. Your public profile stays for as long as your space is active. Payment, tax and accounting records are kept for the period the law requires, and security logs only as long as they are useful. [CONFIRM YOUR REAL PERIODS.]",
    ],
  },
  {
    title: "8. Your rights",
    body: [
      "Depending on where you live, you may ask to see, correct, delete, restrict or move your data, or object to how we use it. You can also complain to your local data protection authority [NAME YOUR AUTHORITY]. To make a request, email [YOUR EMAIL]. We may need to confirm you are the owner of the profile or data before acting.",
    ],
  },
  {
    title: "9. Security and automated decisions",
    body: [
      "We protect data with access controls and encrypted connections, and we verify payment notifications before publishing a profile. We do not make decisions about you that have legal or similarly significant effects using automated processing alone.",
    ],
  },
  {
    title: "10. Changes to this policy",
    body: [
      "We may update this policy when our service or providers change. The version and date at the top always show the latest edition, and we will tell you about important changes where the law requires it.",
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
footer{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:34px;padding-top:18px;border-top:2px solid var(--ink);font-size:clamp(15px,1.5vw,18px);color:var(--muted)}
footer a{color:var(--muted);text-decoration:underline}
`;

export default function PrivacyPage() {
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
            <a href="/refunds">Refunds</a>
            <a href="/">Grid</a>
          </nav>
        </div>

        <p className="eyebrow">DATA PROTECTION</p>
        <h1>Privacy Policy</h1>
        <p className="intro">
          How we handle your information when you visit onehundred, publish a profile or buy a space.
        </p>
        <div className="meta">
          <span>VERSION [YYYY-MM-DD]</span>
          <span>EFFECTIVE [DATE]</span>
          <span>ENGLISH</span>
        </div>

        {sections.map((s) => (
          <section key={s.title}>
            <h2>{s.title}</h2>
            {s.intro && <p>{s.intro}</p>}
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
