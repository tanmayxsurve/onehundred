"use client";
// app/page.tsx  (Next.js App Router, single file, no extra packages)
import { useLayoutEffect, useRef, useState, useEffect } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { bricolageGrotesque } from "@/lib/fonts";
import { Logo as BrandLogo } from "@/components/Logo";


// ---- config ----
const TOTAL = 100;
const START_PRICE = 5; // price of space 001
const STEP = 5; // increase per space

type Sold = {
  name: string;
  url: string;
  icon?: string; // image URL of the logo
  desc?: string; // short description shown in the hover card
  site?: string; // display domain, e.g. "example.com"
  color?: string; // optional hover-card band colour, e.g. "#1650d6"
};

const pad = (n: number) => String(n).padStart(3, "0");
const priceOf = (n: number) => START_PRICE + (n - 1) * STEP;

function Logo({ s, bad, onBad }: { s: Sold; bad: boolean; onBad: () => void }) {
  // eslint-disable-next-line @next/next/no-img-element
  return s.icon && !bad ? (
    <img src={s.icon} alt="" onError={onBad} style={{ maxWidth: '100%', maxHeight: '100%' }} />
  ) : (
    <i style={{ fontSize: 'inherit', color: 'inherit' }}>{s.name.charAt(0).toUpperCase()}</i>
  );
}

function SoldTile({
  n,
  s,
  onShow,
  onHide,
}: {
  n: number;
  s: Sold;
  onShow: (n: number, el: HTMLElement) => void;
  onHide: () => void;
}) {
  const [bad, setBad] = useState(false);
  return (
    <a
      className="sp sold"
      role="listitem"
      style={{ "--i": n } as CSSProperties}
      href={s.url}
      target="_blank"
      rel="noopener"
      aria-label={s.name}
      onMouseEnter={(e) => onShow(n, e.currentTarget)}
      onMouseLeave={onHide}
      onFocus={(e) => onShow(n, e.currentTarget)}
      onBlur={onHide}
    >
      {s.icon && !bad ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="bg" src={s.icon} alt="" />
      ) : (
        <span className="bgc" />
      )}
      <span className="ic">
        <Logo s={s} bad={bad} onBad={() => setBad(true)} />
      </span>
      <span className={`nm${s.name.length > 12 ? " long" : ""}`}>{s.name}</span>
    </a>
  );
}

export default function Page() {
  const [tip, setTip] = useState<{ n: number; rect: DOMRect } | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [tipBad, setTipBad] = useState(false);
  const [spaces, setSpaces] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSpaces = async () => {
    try {
      const response = await fetch('/api/spaces', { cache: 'no-store' });
      const data = await response.json();

      // Handle both array response and error response
      const spacesArray = Array.isArray(data) ? data : data.results || [];
      setSpaces(spacesArray);
      setLoading(false);
    } catch (error) {
      // Log only in development
      if (process.env.NODE_ENV === 'development') {
        console.error('Error loading spaces:', error);
      }
      // Fallback to empty array
      setSpaces([]);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSpaces();
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadSpaces();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  useLayoutEffect(() => {
    if (!tip || !tipRef.current) return setPos(null);
    const { offsetWidth: w, offsetHeight: h } = tipRef.current;
    const r = tip.rect;
    let x = r.right + 10;
    if (x + w > window.innerWidth - 8) x = r.left - w - 10;
    x = Math.max(8, x);
    const y = Math.min(Math.max(8, r.top + r.height / 2 - h / 2), window.innerHeight - h - 8);
    setPos({ x, y });
  }, [tip]);

  const show = (n: number, el: HTMLElement) => {
    setTipBad(false);
    setTip({ n, rect: el.getBoundingClientRect() });
  };
  const hide = () => setTip(null);

  // Ensure spaces is always an array
  const safeSpaces = Array.isArray(spaces) ? spaces : [];

  // Calculate claimed count
  const claimed = safeSpaces.filter((s: any) => s.status === 'claimed').length;

  // Find next available space
  let next = 1;
  for (let i = 1; i <= TOTAL; i++) {
    const space = safeSpaces.find((s: any) => s.id === i);
    if (!space || space.status === 'available') {
      next = i;
      break;
    }
    // If we've checked all spaces and none are available
    if (i === TOTAL) {
      next = TOTAL + 1; // Indicate sold out
    }
  }

  // Check if all spaces are sold out
  const isSoldOut = next > TOTAL;

  // Build sold map from spaces
  const sold: Record<number, Sold> = {};
  safeSpaces.forEach((space: any) => {
    if (space.status === 'claimed') {
      sold[space.id] = {
        name: space.owner_name || `Space ${pad(space.id)}`,
        url: space.owner_link || '#',
        icon: space.owner_icon,
        desc: space.owner_description,
        site: space.owner_link,
      };
    }
  });

  const t = tip ? sold[tip.n] : null;

  return (
    <div className={`root ${bricolageGrotesque.className}`}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="shell">
        <header className="head">
          <div>
            <BrandLogo size={34} />
            <h1>onehundred</h1>
            <p className="pitch">The exclusive directory where indie SaaS founders showcase their work. 100 numbered spots. Early = cheaper. Permanent home on the internet.</p>
          </div>
        </header>

        <section className="buy" aria-label="Next available space">
          <div className="card">
            <p className="count">
              <b>{claimed}</b> of {TOTAL} claimed
            </p>
            {isSoldOut ? (
              <>
                <p className="price">
                  <strong>Sold Out</strong>
                </p>
                <p className="after">
                  All 100 spaces have been claimed. Thank you!
                </p>
                <div className="claim disabled" aria-disabled="true">
                  <span>All spaces claimed</span>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </div>
              </>
            ) : (
              <>
                <p className="price">
                  <strong>${priceOf(next)}</strong>
                  <span>one time, yours for life</span>
                </p>
                <p className="after">
                  Space {pad(next + 1)} will cost ${priceOf(next + 1)}.
                </p>
                <Link className="claim" href="/claim">
                  <span>Claim space {pad(next)}</span>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
              </>
            )}
          </div>
        </section>

        <footer className="foot">
          <Link href="/how-it-works">How it works</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/refunds">Refunds</Link>
        </footer>

        <main className="board-wrap">
          <div className="board" role="list">
            {loading ? (
              <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
                Loading spaces...
              </div>
            ) : (
              Array.from({ length: TOTAL }, (_, i) => {
                const n = i + 1;
                const style = { "--i": n } as CSSProperties;
                if (sold[n]) return <SoldTile key={n} n={n} s={sold[n]} onShow={show} onHide={hide} />;
                if (n === next)
                  return (
                    <Link key={n} className="sp next" role="listitem" style={style} href="/claim" aria-label={`Claim space ${pad(n)} for $${priceOf(n)}`}>
                      <span className="n">{pad(n)}</span>
                      <b>Claim</b>
                      <span className="p">${priceOf(n)}</span>
                    </Link>
                  );
                return (
                  <div key={n} className="sp" role="listitem" style={style}>
                    <span className="n">{pad(n)}</span>
                    <svg className="lock" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 1C9.24 1 7 3.24 7 6v2H5c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2h-2V6c0-2.76-2.24-5-5-5zm0 2c1.66 0 3 1.34 3 3v2H9V6c0-1.66 1.34-3 3-3zm-1 10h2v3h-2z" />
                    </svg>
                    <span className="p">${priceOf(n)}</span>
                  </div>
                );
              })
            )}
          </div>
        </main>
      </div>

      {tip && t && (
        <div
          ref={tipRef}
          role="tooltip"
          className={`tip${pos ? " on" : ""}`}
          style={{ left: pos?.x ?? 0, top: pos?.y ?? 0 }}
        >
          <div className="band" style={{ background: t.color || "var(--green)" }}>
            <span className="tic">
              <Logo s={t} bad={tipBad} onBad={() => setTipBad(true)} />
            </span>
          </div>
          <div className="body">
            <h3>{t.name}</h3>
            {t.desc && <p>{t.desc}</p>}
            <div className="meta">
              <b>{t.site ?? t.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "")}</b>
              <span>Space {pad(tip.n)} · Claimed</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const css = `
:root{
  --paper:#E8ECE6;--cell:#F5F7F3;--ink:#101A14;--muted:#56645A;--line:#BFC9C1;--green:#1E7B4D;--green-deep:#145A37;
  color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)
}
*,*::before,*::after{box-sizing:inherit}
html,body{margin:0;height:100%;overflow:hidden;background:var(--paper);color:var(--ink)}
a{color:inherit}
a:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.root{height:100%}
.shell{height:100%;display:grid;gap:20px 40px;padding:clamp(16px,3vh,32px) clamp(16px,3vw,40px) clamp(16px,2vh,24px);
  grid-template-columns:minmax(300px,380px) 1fr;grid-template-rows:auto auto auto 1fr;
  grid-template-areas:"head board" "buy board" "foot board" ". board"}
.head{grid-area:head;min-width:0;position:relative;z-index:1}
.buy{grid-area:buy;align-self:end;min-width:0;position:relative;z-index:1}
.foot{grid-area:foot;min-width:0;position:relative;z-index:1;margin-top:auto}
.board-wrap{grid-area:board;display:grid;place-items:stretch;min-height:0;min-width:0}

.mark{display:grid;grid-template-columns:repeat(10,1fr);gap:2px;width:34px;height:34px;margin-bottom:18px}
.mark i{background:var(--green);display:block}
h1{margin:64px 0 0;font-size:clamp(34px,4.5vw,72px);line-height:.9;font-weight:800;letter-spacing:-.045em}
.pitch{margin:24px 0 0;max-width:30ch;font-size:clamp(15px,1.5vw,18px);line-height:1.4;color:var(--muted)}

.card{border:2px solid var(--ink);background:var(--cell);padding:20px}
.card .count{margin:0 0 16px;font-size:14px;color:var(--muted)}
.card .count b{color:var(--ink);font-weight:700}
.price{display:flex;align-items:baseline;gap:10px;margin:0}
.price strong{font-size:clamp(48px,6vw,72px);line-height:1;font-weight:800;letter-spacing:-.04em}
.price span{font-size:14px;color:var(--muted)}
.after{margin:8px 0 18px;font-size:14px;color:var(--muted)}
.claim{display:flex;align-items:center;justify-content:space-between;width:100%;height:54px;padding:0 18px;
  background:var(--green);color:#fff;text-decoration:none;font-weight:700;font-size:16px;border:0;transition:background .15s,transform .15s;cursor:pointer}
.claim:hover:not(.disabled){background:var(--green-deep)}
.claim:active:not(.disabled){transform:translateY(1px)}
.claim.disabled{background:var(--muted);cursor:not-allowed;opacity:0.6}
.claim.disabled:hover{background:var(--muted)}
.claim svg{width:20px;height:20px;stroke:#fff;fill:none;stroke-width:2}

.foot{font-size:clamp(15px,1.5vw,18px);color:var(--muted);display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:240px}
.foot a{text-underline-offset:3px;text-decoration:underline}
.foot a:hover{color:var(--ink)}

.board{width:100%;height:100%;min-height:0;display:grid;grid-template-columns:repeat(10,1fr);grid-template-rows:repeat(10,1fr);gap:5px}
.sp{position:relative;min-width:0;min-height:0;overflow:hidden;background:var(--cell);border:1px solid var(--line);
  padding:6px 8px;display:flex;flex-direction:column;justify-content:space-between;text-decoration:none;
  font-size:clamp(9px,1.05vw,13px);color:var(--muted);animation:in .5s both;animation-delay:calc(var(--i) * 7ms)}
.sp .n{font-weight:700;color:var(--ink);font-size:clamp(9px,1.05vw,13px)}
.sp .p{align-self:flex-end;font-variant-numeric:tabular-nums;font-size:clamp(9px,1.05vw,13px)}
.sp .lock{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:clamp(14px,1.8vw,20px);height:clamp(14px,1.8vw,20px);fill:var(--muted);opacity:0.5}

.sp.next{display:flex;flex-direction:column;justify-content:space-between;background:var(--green);border-color:var(--green);color:#d6efe2;cursor:pointer;box-shadow:0 0 0 3px var(--paper),0 0 0 5px var(--green);padding:6px 8px}
.sp.next .n{color:#fff;font-size:clamp(9px,1.05vw,13px)}
.sp.next .p{font-size:clamp(9px,1.05vw,13px);align-self:flex-end}
.sp.next b{color:#fff;font-weight:800;font-size:clamp(9px,1.25vw,14px);letter-spacing:-.01em;text-align:center}

/* claimed tile */
.sp.sold{display:block;padding:0;container-type:size;border-color:transparent;color:#fff;background:#1d2b23;cursor:pointer}
.sp.sold .bg{position:absolute;left:-30%;top:-30%;width:160%;height:160%;object-fit:cover;filter:blur(22px) saturate(1.3)}
.sp.sold .bgc{position:absolute;inset:0;background:var(--green)}
.sp.sold::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.62),rgba(0,0,0,0) 58%)}
.sp.sold .n{position:absolute;top:4px;left:6px;z-index:2;font-size:10px;line-height:1.3;color:#fff;background:rgba(0,0,0,.32);padding:0 5px;border-radius:3px}
.sp.sold .ic{--s:min(calc(100cqh - 25px),92px);position:absolute;left:50%;top:calc((100cqh - 21px - var(--s))/2 + 2px);transform:translateX(-50%);
  z-index:1;width:var(--s);height:var(--s);border-radius:22%;background:#fff;display:grid;place-items:center;overflow:hidden;box-shadow:0 6px 16px rgba(0,0,0,.3)}
.sp.sold .ic img{width:86%;height:86%;object-fit:contain}
.sp.sold .ic i{font-style:normal;font-weight:800;font-size:28px;color:var(--green)}
.sp.sold .nm{position:absolute;left:6px;right:6px;bottom:3px;z-index:2;display:block;text-align:center;line-height:1.15;
  font-size:clamp(9px,.9vw,11.5px);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sp.sold .nm.long{font-size:clamp(8px,.75vw,10px)}
.sp.sold:hover,.sp.sold:focus-visible{outline:2px solid var(--green);outline-offset:-2px}
@container (max-height:74px){.sp.sold .n,.sp.sold .nm{display:none}.sp.sold .ic{--s:78cqh;top:50%;transform:translate(-50%,-50%)}}

/* hover card */
.tip{position:fixed;z-index:20;width:290px;background:var(--cell);color:var(--ink);border:1px solid var(--line);
  box-shadow:0 18px 40px rgba(16,26,20,.2);opacity:0;transform:translateY(4px);transition:opacity .15s,transform .15s;pointer-events:none;overflow:hidden}
.tip.on{opacity:1;transform:none}
.tip .band{height:76px;display:flex;align-items:flex-end;padding:0 16px}
.tip .tic{width:56px;height:56px;border-radius:22%;background:#fff;border:1px solid var(--line);display:grid;place-items:center;overflow:hidden;transform:translateY(28px)}
.tip .tic img{width:78%;height:78%;object-fit:contain}
.tip .tic i{font-style:normal;font-weight:800;font-size:24px;color:var(--green)}
.tip .body{padding:38px 16px 14px}
.tip h3{margin:0 0 4px;font-size:20px;font-weight:800;letter-spacing:-.02em;overflow-wrap:anywhere}
.tip p{margin:0 0 14px;font-size:13px;line-height:1.45;color:var(--muted)}
.tip .meta{display:flex;justify-content:space-between;gap:10px;padding-top:10px;border-top:1px solid var(--line);font-size:12px;color:var(--muted)}
.tip .meta b{color:var(--green);font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(hover:none){.tip{display:none}}

@keyframes in{from{opacity:0;transform:scale(.88)}to{opacity:1;transform:none}}

@media(max-width:860px){
  .shell{grid-template-columns:1fr;grid-template-rows:auto auto;gap:16px;grid-template-areas:"head" "board" "buy" "foot";display:flex;flex-direction:column;overflow-y:auto;padding-bottom:120px}
  .mark{display:none}
  .head{display:flex;flex-direction:column;gap:12px;flex-shrink:0;align-items:center;text-align:center}
  .head > div:first-child{display:flex;flex-direction:column;align-items:center;gap:8px}
  .head > div:first-child > svg,
  .head > div:first-child > h1{display:inline-block;vertical-align:middle}
  .head > div:first-child > :not(.pitch){display:inline-block}
  .head > div:first-child > br{display:inline}
  h1{font-size:clamp(34px,11vw,52px);margin:0 0 0 8px;line-height:1}
  .pitch{display:block;font-size:13px;max-width:90%;margin:8px 0 0;line-height:1.4;color:var(--muted)}
  .foot{order:-1;justify-content:center;font-size:12px;flex-shrink:0;margin-top:0;gap:8px 12px}
  .board-wrap{flex:0 0 auto;min-height:600px;width:100%}
  .board{grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(20,1fr);gap:8px;height:100%}
  .sp{padding:8px 6px;font-size:clamp(10px,2vw,12px)}.sp .p{display:block;font-size:clamp(10px,1.8vw,11px)}
  .sp .n{font-size:clamp(10px,2vw,12px)}
  .sp.next{padding:8px 6px}
  .sp.next .n,.sp.next .p{font-size:clamp(10px,1.8vw,11px)}
  .sp.next b{font-size:clamp(11px,2.2vw,13px)}
  .sp.sold .nm,.sp.sold .n{display:block;font-size:clamp(10px,1.8vw,12px)}
  .sp.sold .ic{--s:min(60cqh,65cqw);top:50%;transform:translate(-50%,-50%)}
  .card{padding:16px 14px;display:flex;flex-direction:column;align-items:center;text-align:center;width:100%}
  .card .count{margin:0 0 8px;font-size:12px}
  .price{justify-content:center;display:flex;flex-direction:column;align-items:center;gap:4px;margin:0}
  .price strong{font-size:34px;margin:0}
  .price span{display:block;font-size:12px;color:var(--muted);margin:0}
  .after{display:block;font-size:12px;margin:8px 0 0;color:var(--muted)}
  .claim{height:46px;width:100%;gap:10px;font-size:14px;justify-content:center;margin-top:8px}
  .buy{flex-shrink:0;position:sticky;bottom:0;background:var(--paper);padding:12px;border-top:1px solid var(--line);display:flex;justify-content:center;width:100%}
}
@media(max-width:600px){
  .board{grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(20,1fr);gap:6px}
  .sp{padding:6px 4px;font-size:clamp(9px,1.8vw,11px);min-height:48px}
  .sp .n,.sp .p{font-size:clamp(9px,1.6vw,10px)}
  .sp.next .n,.sp.next .p{font-size:clamp(9px,1.6vw,10px)}
  .sp.next b{font-size:clamp(10px,2vw,12px)}
  .sp.sold .nm{font-size:clamp(9px,1.6vw,11px)}
  .sp.sold .n{font-size:clamp(9px,1.6vw,10px)}
  .sp.sold .ic{--s:min(55cqh,60cqw)}
}
@media(max-width:480px){
  .shell{padding:12px clamp(12px,2vw,16px)}
  .board{grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(20,1fr);gap:5px}
  .sp{padding:5px 3px;font-size:clamp(8px,1.5vw,10px);min-height:42px}
  .sp .n,.sp .p{font-size:clamp(8px,1.4vw,9px)}
  .sp.next .n,.sp.next .p{font-size:clamp(8px,1.4vw,9px)}
  .sp.next b{font-size:clamp(9px,1.8vw,11px)}
  .sp.sold .nm{font-size:clamp(8px,1.4vw,10px)}
  .sp.sold .n{font-size:clamp(8px,1.4vw,9px)}
  .sp.sold .ic{--s:min(50cqh,55cqw)}
}
@media(prefers-reduced-motion:reduce){.sp{animation:none}.claim,.tip{transition:none}}
`;
