"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { bricolageGrotesque } from "@/lib/fonts";
import { useSearchParams } from "next/navigation";
import { Logo } from "@/components/Logo";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const [profile, setProfile] = useState<any>(null);
  const [processing, setProcessing] = useState(false);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    const space = searchParams.get("space") || "001";
    const name = searchParams.get("name") || "Your Company";
    const url = searchParams.get("url") || "yourwebsite.com";
    const price = searchParams.get("price") || "20";
    const icon = searchParams.get("icon") || "";
    const description = searchParams.get("description") || "";
    setProfile({ space, name, url, price, icon, description });
  }, [searchParams]);

  const handlePayment = async () => {
    setProcessing(true);

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          space: parseInt(profile.space),
          name: profile.name,
          url: profile.url,
          description: profile.description || '',
          icon: profile.icon || `${profile.url.startsWith('http') ? profile.url : 'https://' + profile.url}/favicon.ico`,
          price: parseInt(profile.price),
        }),
      });

      if (!response.ok) {
        throw new Error('Payment failed');
      }

      const data = await response.json();

      // Redirect to Dodo Payments checkout page
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (error) {
      // Log only in development
      if (process.env.NODE_ENV === 'development') {
        console.error('Payment error:', error);
      }
      setProcessing(false);
      alert('Failed to initiate payment. Please try again.');
    }
  };

  if (complete) {
    return (
      <div className="container">
        <div className="success-card">
          <div className="success-icon">✓</div>
          <h1>Payment Successful!</h1>
          <p className="success-text">Congratulations! You've claimed Space #{profile?.space}.</p>
          <p className="redirect-text">Redirecting you to the grid...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="checkout-card">
        <div className="header">
          <Link href="/" className="logo-link">
            <Logo size={28} />
            <span className="logo-text">onehundred</span>
          </Link>
        </div>

        <div className="content">
          <h1>Complete Your Purchase</h1>
          <p className="subtitle">Review your order and complete payment</p>

          <div className="order-summary">
            <h2>Order Summary</h2>
            <div className="order-item">
              <div className="item-label">Space Number</div>
              <div className="item-value">#{profile?.space}</div>
            </div>
            <div className="order-item">
              <div className="item-label">Company Name</div>
              <div className="item-value">{profile?.name}</div>
            </div>
            <div className="order-item">
              <div className="item-label">Website</div>
              <div className="item-value">{profile?.url}</div>
            </div>
            <div className="order-divider"></div>
            <div className="order-item total">
              <div className="item-label">Total (One-time payment)</div>
              <div className="item-value">${profile?.price}</div>
            </div>
          </div>

          <div className="payment-section">
            <h2>Payment Method</h2>
            <div className="payment-method">
              <div className="card-icon">💳</div>
              <div className="card-info">
                <div className="card-number">•••• •••• •••• 4242</div>
                <div className="card-details">Visa ending in 4242</div>
              </div>
            </div>
          </div>

          <button className="pay-button" onClick={handlePayment} disabled={processing}>
            {processing ? (<><span className="spinner"></span>Processing...</>) : (<>Pay ${profile?.price} →</>)}
          </button>

          <div className="info-banner">
            <p><strong>After payment:</strong> You'll be redirected back to the grid. If you're stuck on the payment status page, click "Back to site" or use the button below.</p>
          </div>

          <p className="secure-text">🔒 Secured by Dodo Payments • Your payment information is encrypted</p>
          <a href="/" className="back-link">← Back to site</a>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <div className={bricolageGrotesque.className} style={{ height: "100vh" }}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <Suspense fallback={<div className="container"><div className="checkout-card"><div className="content"><h1>Loading...</h1></div></div></div>}>
        <CheckoutContent />
      </Suspense>
    </div>
  );
}

const css = `
:root{--paper:#E8ECE6;--cell:#F5F7F3;--ink:#101A14;--muted:#56645A;--line:#BFC9C1;--green:#1E7B4D;--green-deep:#145A37;box-sizing:border-box}
*,*::before,*::after{box-sizing:inherit}
html,body{margin:0;background:var(--paper);color:var(--ink);font-family:inherit}
.container{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.checkout-card{max-width:540px;width:100%;background:var(--cell);border:2px solid var(--ink);overflow:hidden}
.header{padding:24px 32px;border-bottom:2px solid var(--ink);display:flex;align-items:center;justify-content:center}
.logo-link{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--ink)}
.mini-logo{width:28px;height:28px;display:grid;grid-template-columns:repeat(10,1fr);gap:1px}
.mini-logo i{background:var(--green);display:block}
.logo-text{font-size:18px;font-weight:700;letter-spacing:-.02em}
.content{padding:32px}
h1{margin:0 0 8px;font-size:28px;font-weight:800;color:var(--ink);letter-spacing:-.03em}
.subtitle{margin:0 0 32px;font-size:14px;color:var(--muted)}
h2{margin:0 0 16px;font-size:14px;font-weight:600;color:var(--ink);letter-spacing:.05em;text-transform:uppercase}
.order-summary{background:#fff;border:2px solid var(--ink);padding:20px;margin-bottom:32px}
.order-item{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.order-item:last-child{margin-bottom:0}
.item-label{font-size:14px;color:var(--muted)}
.item-value{font-size:14px;color:var(--ink);font-weight:500}
.order-divider{height:2px;background:var(--line);margin:16px 0}
.order-item.total .item-label{font-size:16px;font-weight:600;color:var(--ink)}
.order-item.total .item-value{font-size:24px;font-weight:800;color:var(--green)}
.payment-section{margin-bottom:32px}
.payment-method{display:flex;align-items:center;gap:14px;padding:16px;background:#fff;border:2px solid var(--ink)}
.card-icon{font-size:28px}
.card-info{flex:1}
.card-number{font-size:15px;color:var(--ink);font-weight:500;margin-bottom:4px}
.card-details{font-size:12px;color:var(--muted)}
.pay-button{width:100%;height:54px;background:var(--green);color:#fff;border:0;font:700 15px inherit;font-family:inherit;letter-spacing:.05em;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;transition:filter 0.2s}
.pay-button:hover:not(:disabled){filter:brightness(0.95)}
.pay-button:disabled{opacity:0.7;cursor:not-allowed}
.spinner{width:16px;height:16px;border:2px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.info-banner{background:#fff;border:2px solid var(--green);border-radius:4px;padding:16px;margin:20px 0;font-size:13px;color:var(--ink);line-height:1.6}
.info-banner p{margin:0;color:var(--muted)}
.info-banner strong{color:var(--ink);font-weight:600}
.secure-text{margin:16px 0 0;text-align:center;font-size:12px;color:var(--muted)}
.back-link{display:block;text-align:center;margin-top:20px;font-size:13px;color:var(--green);text-decoration:none;font-weight:600}
.back-link:hover{text-decoration:underline}
.success-card{max-width:480px;width:100%;background:var(--cell);border:2px solid var(--green);padding:48px 32px;text-align:center}
.success-icon{width:80px;height:80px;margin:0 auto 24px;background:var(--green);color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:48px;font-weight:700}
.success-card h1{margin:0 0 12px;font-size:32px;color:var(--ink);font-weight:800}
.success-text{font-size:16px;color:var(--muted);margin:0 0 24px}
.redirect-text{font-size:14px;color:var(--green);margin:0}
@media(max-width:640px){.checkout-card,.success-card{border-left:0;border-right:0}.content{padding:24px 20px}h1{font-size:24px}.order-summary{padding:16px}}
`;
