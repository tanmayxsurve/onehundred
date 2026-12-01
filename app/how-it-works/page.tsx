"use client";
import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { useEffect } from "react";

const font = Bricolage_Grotesque({ subsets: ["latin"], weight: ["400", "500", "700", "800"] });

const START_PRICE = 5;
const STEP = 5;
const NEXT = 1;
const priceOf = (n: number) => START_PRICE + (n - 1) * STEP;
const pad = (n: number) => String(n).padStart(3, "0");

const steps = [
  {
    title: "Take the next open space",
    text: "Spaces are sold one at a time, in numbered order. There is no picking and choosing: the only space you can buy is the next one in line.",
  },
  {
    title: "Enter your website",
    text: "Type in your link and we pull in your name, description and icon for you. Happy with it? Leave it. Want to tweak something? Edit it before you pay.",
  },
  {
    title: "Pay one time",
    text: "The price you see is the full price you pay, and it never repeats. No subscription, no renewal, no extra fees added at checkout.",
  },
  {
    title: "Your tile goes live",
    text: "As soon as payment is confirmed, your profile appears in the grid with your icon and a hover preview. Every tile stays on display for everyone to see.",
  },
];

const ladder = [1, 2, 3, 10, 25, 50, 100];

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
.intro{margin:22px 0 30px;font-size:clamp(15px,1.5vw,18px);line-height:1.6;color:var(--muted);max-width:520px}
.steps{list-style:none;margin:0;padding:0;border-top:2px solid var(--ink)}
.steps li{display:grid;grid-template-columns:56px 1fr;gap:6px 14px;padding:24px 0;border-bottom:1px solid var(--line)}
.num{font-size:28px;font-weight:700;letter-spacing:-.03em;color:var(--green);line-height:1}
.steps h2{margin:0 0 8px;font-size:clamp(15px,1.5vw,18px);font-weight:600;color:var(--ink)}
.steps p{margin:0;font-size:clamp(15px,1.5vw,18px);line-height:1.7;color:var(--muted)}
.block{margin-top:30px}
.block h3{margin:0 0 12px;font-size:10px;font-weight:600;letter-spacing:.24em;color:var(--muted)}
.ladder{display:grid;grid-template-columns:repeat(auto-fit,minmax(86px,1fr));border:2px solid var(--ink)}
.ladder div{padding:12px 14px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);margin:0 -1px -1px 0}
.ladder small{display:block;font-size:9px;letter-spacing:.14em;color:var(--muted);margin-bottom:5px}
.ladder b{font-size:16px;color:var(--ink);font-weight:700}
.ladder .now b{color:var(--green)}
.cap{margin:10px 0 0;font-size:11px;color:var(--muted)}
.note{padding:14px 16px;border-left:3px solid var(--green);background:rgba(30,123,77,.1)}
.note b{display:block;margin-bottom:4px;font-size:13px;color:var(--ink);font-weight:600}
.note p{margin:0;font-size:12.5px;line-height:1.7;color:var(--muted)}
.note a{color:var(--ink);text-decoration:underline}
.cta{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:30px;height:52px;background:var(--green);color:#fff;text-decoration:none;font-weight:700;font-size:12px;letter-spacing:.12em}
.cta:hover{filter:brightness(0.95)}
footer{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:34px;padding-top:18px;border-top:2px solid var(--ink);font-size:clamp(15px,1.5vw,18px);color:var(--muted)}
footer a{color:var(--muted);text-decoration:underline}
@media(max-width:480px){.steps li{grid-template-columns:42px 1fr}.num{font-size:22px}}
`;

export default function HowItWorksPage() {
  useEffect(() => {
    // Force reset overflow when navigating from home page
    document.documentElement.style.overflow = 'auto';
    document.body.style.overflow = 'auto';

    return () => {
      // Cleanup
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, []);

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
            <a href="/terms">Terms</a>
            <a href="/privacy">Privacy</a>
            <a href="/refunds">Refunds</a>
            <a href="/">Grid</a>
          </nav>
        </div>

        <p className="eyebrow">THE BASICS</p>
        <h1>How it works</h1>
        <p className="intro">
          One grid, a hundred profiles, and every single one stays on display. Here is how you get yours in four steps.
        </p>

        <ol className="steps">
          {steps.map((s, i) => (
            <li key={s.title}>
              <span className="num">{pad(i + 1).slice(1)}</span>
              <div>
                <h2>{s.title}</h2>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="block">
          <h3>HOW THE PRICE GROWS</h3>
          <div className="ladder">
            {ladder.map((n) => (
              <div key={n} className={n === NEXT ? "now" : ""}>
                <small>SPACE {pad(n)}</small>
                <b>${priceOf(n)}</b>
              </div>
            ))}
          </div>
          <p className="cap">Each space costs ${STEP} more than the one before it.</p>
        </div>

        <div className="block note">
          <b>Lifetime placement</b>
          <p>
            Pay once and your space stays for as long as onehundred is running. See the{" "}
            <a href="/terms">Terms</a> for exactly what lifetime means.
          </p>
        </div>

        <a className="cta" href="/claim">
          CLAIM SPACE {pad(NEXT)} · ${priceOf(NEXT)} <span aria-hidden="true">→</span>
        </a>

        <footer>
          <span>© 2026 onehundred</span>
        </footer>
      </div>
    </div>
  );
}
