import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

function LandingPage() {
  const observerRef = useRef(null);

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('lp-visible');
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.lp-animate').forEach((el) => {
      observerRef.current.observe(el);
    });

    return () => observerRef.current?.disconnect();
  }, []);

  const features = [
    {
      icon: '📊',
      title: 'Smart Dashboard',
      desc: 'Get a bird\'s-eye view of your finances with real-time charts, trends, and category breakdowns.',
    },
    {
      icon: '💸',
      title: 'Track Every Penny',
      desc: 'Log income and expenses in seconds. Categorize, search, and filter your transactions effortlessly.',
    },
    {
      icon: '🎯',
      title: 'Budget Goals',
      desc: 'Set monthly spending limits per category. Get visual alerts before you overspend.',
    },
    {
      icon: '📈',
      title: 'Trend Analysis',
      desc: 'Beautiful line and bar charts show your income vs expense trends across months.',
    },
    {
      icon: '🔒',
      title: 'Bank-Grade Security',
      desc: 'Your data is encrypted and secured with JWT authentication. Your finances, your eyes only.',
    },
    {
      icon: '💱',
      title: 'Multi-Currency',
      desc: 'Support for INR, USD, EUR, GBP, and JPY. Switch your preferred currency anytime.',
    },
  ];

  const stats = [
    { value: '10K+', label: 'Active Users' },
    { value: '₹50Cr+', label: 'Money Tracked' },
    { value: '99.9%', label: 'Uptime' },
    { value: '4.9★', label: 'User Rating' },
  ];

  return (
    <div className="lp-wrapper">
      {/* ═══ NAVBAR ═══ */}
      <nav className="lp-nav">
        <div className="lp-nav-inner">
          <div className="lp-nav-brand">
            <div className="lp-nav-logo">₹</div>
            <span className="lp-nav-name">FinanceTracker</span>
          </div>
          <div className="lp-nav-links">
            <a href="#features" className="lp-nav-link">Features</a>
            <a href="#how-it-works" className="lp-nav-link">How It Works</a>
            <Link to="/login" className="lp-nav-link">Login</Link>
            <Link to="/register" className="btn btn-primary" style={{ padding: '10px 24px' }}>
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* ═══ HERO ═══ */}
      <section className="lp-hero">
        <div className="lp-hero-bg-orbs">
          <div className="lp-orb lp-orb-1" />
          <div className="lp-orb lp-orb-2" />
          <div className="lp-orb lp-orb-3" />
        </div>

        <div className="lp-hero-content lp-animate">
          <div className="lp-hero-badge">
            <span className="lp-badge-dot" />
            #1 Personal Finance App in India
          </div>
          <h1 className="lp-hero-title">
            Your Money,
            <br />
            <span className="lp-gradient-text">Your Rules.</span>
          </h1>
          <p className="lp-hero-subtitle">
            Stop guessing where your money goes. Track expenses, set budgets, and 
            take full control of your financial future — all in one beautifully 
            designed app.
          </p>
          <div className="lp-hero-cta">
            <Link to="/register" className="btn btn-primary btn-lg lp-cta-primary">
              Start Tracking — It's Free
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
            </Link>
            <a href="#features" className="btn btn-secondary btn-lg">
              See Features
            </a>
          </div>
          <div className="lp-hero-trust">
            <div className="lp-trust-avatars">
              {['D', 'A', 'R', 'P', 'S'].map((l, i) => (
                <div key={i} className="lp-trust-avatar" style={{ zIndex: 5 - i, marginLeft: i ? '-8px' : 0 }}>{l}</div>
              ))}
            </div>
            <span className="lp-trust-text">Trusted by <strong>10,000+</strong> users across India</span>
          </div>
        </div>

        <div className="lp-hero-image lp-animate">
          <div className="lp-hero-image-glow" />
          <img src="/images/dashboard_hero.png" alt="FinanceTracker Dashboard" className="lp-hero-img" />
        </div>
      </section>

      {/* ═══ STATS BAR ═══ */}
      <section className="lp-stats lp-animate">
        {stats.map((stat, i) => (
          <div key={i} className="lp-stat-item">
            <div className="lp-stat-value">{stat.value}</div>
            <div className="lp-stat-label">{stat.label}</div>
          </div>
        ))}
      </section>

      {/* ═══ FEATURES ═══ */}
      <section id="features" className="lp-features">
        <div className="lp-section-header lp-animate">
          <h2 className="lp-section-title">
            Everything you need to
            <br />
            <span className="lp-gradient-text">master your money</span>
          </h2>
          <p className="lp-section-subtitle">
            Powerful tools wrapped in a stunning interface. No spreadsheets, no complexity — just clarity.
          </p>
        </div>

        <div className="lp-features-grid">
          {features.map((f, i) => (
            <div key={i} className="lp-feature-card lp-animate">
              <div className="lp-feature-icon">{f.icon}</div>
              <h3 className="lp-feature-title">{f.title}</h3>
              <p className="lp-feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section id="how-it-works" className="lp-how">
        <div className="lp-section-header lp-animate">
          <h2 className="lp-section-title">
            Get started in
            <br />
            <span className="lp-gradient-text">3 simple steps</span>
          </h2>
        </div>

        <div className="lp-steps">
          <div className="lp-step lp-animate">
            <div className="lp-step-number">01</div>
            <div className="lp-step-content">
              <h3 className="lp-step-title">Create Your Account</h3>
              <p className="lp-step-desc">Sign up in under 30 seconds. No credit card required. Just your name, email, and a password.</p>
            </div>
          </div>
          <div className="lp-step lp-animate">
            <div className="lp-step-number">02</div>
            <div className="lp-step-content">
              <h3 className="lp-step-title">Add Your Transactions</h3>
              <p className="lp-step-desc">Log your daily income and expenses. Categorize them, add notes, and watch your dashboard come alive.</p>
            </div>
          </div>
          <div className="lp-step lp-animate">
            <div className="lp-step-number">03</div>
            <div className="lp-step-content">
              <h3 className="lp-step-title">Take Control</h3>
              <p className="lp-step-desc">Set budgets, analyze trends, and make smarter financial decisions. Your future self will thank you.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ SHOWCASE ═══ */}
      <section className="lp-showcase">
        <div className="lp-showcase-grid">
          <div className="lp-showcase-text lp-animate">
            <h2 className="lp-section-title" style={{ textAlign: 'left' }}>
              Your finances,
              <br />
              <span className="lp-gradient-text">beautifully organized</span>
            </h2>
            <p className="lp-section-subtitle" style={{ textAlign: 'left', maxWidth: '100%' }}>
              We obsess over every pixel so you can obsess over your savings. 
              Our premium dark-theme interface with glassmorphism design makes 
              managing money feel like a luxury — not a chore.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '32px' }}>
              {['Real-time budget tracking with visual progress bars', 'Category-wise expense breakdown with pie charts', 'Monthly income vs expense trend analysis'].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ 
                    width: '24px', height: '24px', borderRadius: '50%', 
                    background: 'rgba(16,185,129,0.15)', color: '#10b981',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '14px'
                  }}>✓</div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="lp-showcase-image lp-animate">
            <img src="/images/finance_illustration.png" alt="Finance Tracking" className="lp-showcase-img" />
          </div>
        </div>
      </section>

      {/* ═══ SECURITY ═══ */}
      <section className="lp-security">
        <div className="lp-showcase-grid" style={{ direction: 'rtl' }}>
          <div className="lp-showcase-text lp-animate" style={{ direction: 'ltr' }}>
            <h2 className="lp-section-title" style={{ textAlign: 'left' }}>
              Your data is
              <br />
              <span className="lp-gradient-text">fortress-level secure</span>
            </h2>
            <p className="lp-section-subtitle" style={{ textAlign: 'left', maxWidth: '100%' }}>
              We take your privacy seriously. Your financial data is encrypted, 
              protected by industry-standard JWT authentication, and never shared 
              with third parties. Ever.
            </p>
            <div style={{ display: 'flex', gap: '16px', marginTop: '32px', flexWrap: 'wrap' }}>
              {['🔐 Encrypted Data', '🛡️ JWT Auth', '🚫 No Ads', '✅ GDPR Ready'].map((tag, i) => (
                <div key={i} style={{
                  padding: '8px 16px', borderRadius: '999px',
                  background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)',
                  fontSize: '13px', fontWeight: 600, color: 'var(--accent-primary-light)'
                }}>{tag}</div>
              ))}
            </div>
          </div>
          <div className="lp-showcase-image lp-animate" style={{ direction: 'ltr' }}>
            <img src="/images/security_illustration.png" alt="Security" className="lp-showcase-img" />
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="lp-cta-section lp-animate">
        <div className="lp-cta-card">
          <div className="lp-cta-orb lp-cta-orb-1" />
          <div className="lp-cta-orb lp-cta-orb-2" />
          <h2 className="lp-cta-title">
            Ready to take control of your <span className="lp-gradient-text">finances?</span>
          </h2>
          <p className="lp-cta-subtitle">
            Join thousands of Indians who are already saving smarter. It's 100% free.
          </p>
          <Link to="/register" className="btn btn-primary btn-lg lp-cta-primary" style={{ fontSize: '18px', padding: '16px 40px' }}>
            Create Free Account
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </Link>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="lp-footer">
        <div className="lp-footer-inner">
          <div className="lp-footer-brand">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <div className="lp-nav-logo">₹</div>
              <span className="lp-nav-name">FinanceTracker</span>
            </div>
            <p style={{ color: 'var(--text-tertiary)', fontSize: '14px', lineHeight: '1.6', maxWidth: '300px' }}>
              The smartest way to track your money. Built with ❤️ in India.
            </p>
          </div>
          <div className="lp-footer-links">
            <div className="lp-footer-col">
              <h4 className="lp-footer-heading">Product</h4>
              <a href="#features" className="lp-footer-link">Features</a>
              <a href="#how-it-works" className="lp-footer-link">How It Works</a>
              <Link to="/register" className="lp-footer-link">Sign Up</Link>
            </div>
            <div className="lp-footer-col">
              <h4 className="lp-footer-heading">Legal</h4>
              <a href="#" className="lp-footer-link">Privacy Policy</a>
              <a href="#" className="lp-footer-link">Terms of Service</a>
              <a href="#" className="lp-footer-link">Cookie Policy</a>
            </div>
          </div>
        </div>
        <div className="lp-footer-bottom">
          <p>© 2026 FinanceTracker. All rights reserved.</p>
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: landingStyles }} />
    </div>
  );
}

const landingStyles = `
/* ═══ WRAPPER ═══ */
.lp-wrapper {
  background: var(--bg-primary);
  min-height: 100vh;
  overflow-x: hidden;
}

/* ═══ ANIMATIONS ═══ */
.lp-animate {
  opacity: 0;
  transform: translateY(40px);
  transition: opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
}

.lp-animate.lp-visible {
  opacity: 1;
  transform: translateY(0);
}

/* ═══ NAV ═══ */
.lp-nav {
  position: fixed;
  top: 0; left: 0; right: 0;
  z-index: 100;
  background: rgba(10, 10, 15, 0.75);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border-subtle);
}

.lp-nav-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 14px 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.lp-nav-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.lp-nav-logo {
  width: 38px; height: 38px;
  background: var(--accent-gradient);
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  font-size: 20px; font-weight: 800; color: white;
}

.lp-nav-name {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.lp-nav-links {
  display: flex;
  align-items: center;
  gap: 28px;
}

.lp-nav-link {
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
  transition: color 0.2s;
}

.lp-nav-link:hover {
  color: var(--text-primary);
}

/* ═══ HERO ═══ */
.lp-hero {
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
  padding: 140px 32px 80px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: 60px;
}

.lp-hero-bg-orbs {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.lp-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(120px);
  opacity: 0.3;
}

.lp-orb-1 {
  width: 500px; height: 500px;
  background: #6366f1;
  top: -100px; left: -100px;
  animation: orbFloat 20s ease-in-out infinite;
}

.lp-orb-2 {
  width: 400px; height: 400px;
  background: #8b5cf6;
  bottom: -50px; right: -100px;
  animation: orbFloat 15s ease-in-out infinite reverse;
}

.lp-orb-3 {
  width: 300px; height: 300px;
  background: #ec4899;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  animation: orbFloat 25s ease-in-out infinite;
}

@keyframes orbFloat {
  0%, 100% { transform: translate(0, 0); }
  25% { transform: translate(30px, -40px); }
  50% { transform: translate(-20px, 30px); }
  75% { transform: translate(40px, 20px); }
}

.lp-hero-content {
  position: relative;
  z-index: 2;
}

.lp-hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  border-radius: 999px;
  background: rgba(99, 102, 241, 0.1);
  border: 1px solid rgba(99, 102, 241, 0.2);
  font-size: 13px;
  font-weight: 600;
  color: var(--accent-primary-light);
  margin-bottom: 24px;
}

.lp-badge-dot {
  width: 8px; height: 8px;
  border-radius: 50%;
  background: #10b981;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(0.8); }
}

.lp-hero-title {
  font-size: 60px;
  font-weight: 800;
  line-height: 1.1;
  color: var(--text-primary);
  letter-spacing: -2px;
  margin-bottom: 24px;
}

.lp-gradient-text {
  background: var(--accent-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.lp-hero-subtitle {
  font-size: 18px;
  color: var(--text-secondary);
  line-height: 1.7;
  margin-bottom: 36px;
  max-width: 480px;
}

.lp-hero-cta {
  display: flex;
  gap: 16px;
  margin-bottom: 40px;
}

.lp-cta-primary {
  position: relative;
  overflow: hidden;
}

.lp-cta-primary::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
  transform: translateX(-100%);
  animation: shimmer 3s infinite;
}

@keyframes shimmer {
  100% { transform: translateX(100%); }
}

.lp-hero-trust {
  display: flex;
  align-items: center;
  gap: 16px;
}

.lp-trust-avatars {
  display: flex;
}

.lp-trust-avatar {
  width: 32px; height: 32px;
  border-radius: 50%;
  background: var(--accent-gradient);
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; font-weight: 700; color: white;
  border: 2px solid var(--bg-primary);
}

.lp-trust-text {
  font-size: 14px;
  color: var(--text-tertiary);
}

.lp-trust-text strong {
  color: var(--text-primary);
}

/* Hero Image */
.lp-hero-image {
  position: relative;
  z-index: 2;
}

.lp-hero-image-glow {
  position: absolute;
  inset: -40px;
  background: radial-gradient(ellipse at center, rgba(99, 102, 241, 0.2) 0%, transparent 70%);
  z-index: 0;
}

.lp-hero-img {
  width: 100%;
  border-radius: 16px;
  border: 1px solid var(--border-subtle);
  box-shadow: 0 20px 60px -15px rgba(0, 0, 0, 0.7), 0 0 40px rgba(99, 102, 241, 0.1);
  position: relative;
  z-index: 1;
  animation: heroFloat 6s ease-in-out infinite;
}

@keyframes heroFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}

/* ═══ STATS ═══ */
.lp-stats {
  max-width: 1000px;
  margin: 0 auto;
  padding: 40px 32px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-subtle);
  border-radius: 20px;
  backdrop-filter: blur(12px);
}

.lp-stat-item {
  text-align: center;
}

.lp-stat-value {
  font-size: 32px;
  font-weight: 800;
  background: var(--accent-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 4px;
}

.lp-stat-label {
  font-size: 14px;
  color: var(--text-tertiary);
  font-weight: 500;
}

/* ═══ FEATURES ═══ */
.lp-features {
  max-width: 1200px;
  margin: 0 auto;
  padding: 120px 32px;
}

.lp-section-header {
  text-align: center;
  margin-bottom: 64px;
}

.lp-section-title {
  font-size: 40px;
  font-weight: 800;
  line-height: 1.2;
  color: var(--text-primary);
  letter-spacing: -1px;
  margin-bottom: 16px;
}

.lp-section-subtitle {
  font-size: 17px;
  color: var(--text-secondary);
  line-height: 1.6;
  max-width: 540px;
  margin: 0 auto;
  text-align: center;
}

.lp-features-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.lp-feature-card {
  padding: 32px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  position: relative;
  overflow: hidden;
}

.lp-feature-card::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 3px;
  background: var(--accent-gradient);
  opacity: 0;
  transition: opacity 0.3s;
}

.lp-feature-card:hover {
  border-color: var(--border-medium);
  transform: translateY(-4px);
  box-shadow: 0 12px 40px -10px rgba(0, 0, 0, 0.4);
}

.lp-feature-card:hover::before {
  opacity: 1;
}

.lp-feature-icon {
  font-size: 36px;
  margin-bottom: 16px;
  display: block;
}

.lp-feature-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 10px;
}

.lp-feature-desc {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
}

/* ═══ HOW IT WORKS ═══ */
.lp-how {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 32px 120px;
}

.lp-steps {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.lp-step {
  display: flex;
  gap: 24px;
  align-items: flex-start;
  padding: 32px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  transition: all 0.3s;
}

.lp-step:hover {
  border-color: var(--border-medium);
  box-shadow: 0 8px 30px -10px rgba(0, 0, 0, 0.3);
}

.lp-step-number {
  font-size: 32px;
  font-weight: 800;
  background: var(--accent-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  flex-shrink: 0;
  line-height: 1;
}

.lp-step-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.lp-step-desc {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
}

/* ═══ SHOWCASE ═══ */
.lp-showcase, .lp-security {
  max-width: 1200px;
  margin: 0 auto;
  padding: 80px 32px;
}

.lp-showcase-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 64px;
  align-items: center;
}

.lp-showcase-img {
  width: 100%;
  border-radius: 20px;
  animation: heroFloat 8s ease-in-out infinite;
}

/* ═══ CTA ═══ */
.lp-cta-section {
  max-width: 1000px;
  margin: 0 auto;
  padding: 80px 32px;
}

.lp-cta-card {
  position: relative;
  text-align: center;
  padding: 80px 48px;
  border-radius: 24px;
  background: rgba(99, 102, 241, 0.08);
  border: 1px solid rgba(99, 102, 241, 0.2);
  overflow: hidden;
}

.lp-cta-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.4;
}

.lp-cta-orb-1 {
  width: 300px; height: 300px;
  background: #6366f1;
  top: -100px; left: -50px;
}

.lp-cta-orb-2 {
  width: 250px; height: 250px;
  background: #8b5cf6;
  bottom: -80px; right: -40px;
}

.lp-cta-title {
  font-size: 36px;
  font-weight: 800;
  color: var(--text-primary);
  letter-spacing: -1px;
  margin-bottom: 16px;
  position: relative;
  z-index: 1;
}

.lp-cta-subtitle {
  font-size: 17px;
  color: var(--text-secondary);
  margin-bottom: 36px;
  position: relative;
  z-index: 1;
}

/* ═══ FOOTER ═══ */
.lp-footer {
  border-top: 1px solid var(--border-subtle);
  padding: 48px 32px 24px;
}

.lp-footer-inner {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  gap: 48px;
  margin-bottom: 40px;
}

.lp-footer-links {
  display: flex;
  gap: 64px;
}

.lp-footer-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.lp-footer-heading {
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.lp-footer-link {
  font-size: 14px;
  color: var(--text-tertiary);
  transition: color 0.2s;
}

.lp-footer-link:hover {
  color: var(--text-primary);
}

.lp-footer-bottom {
  max-width: 1200px;
  margin: 0 auto;
  padding-top: 24px;
  border-top: 1px solid var(--border-subtle);
  text-align: center;
  font-size: 13px;
  color: var(--text-tertiary);
}

/* ═══ RESPONSIVE ═══ */
@media (max-width: 992px) {
  .lp-hero {
    grid-template-columns: 1fr;
    text-align: center;
    padding-top: 120px;
  }
  
  .lp-hero-subtitle { max-width: 100%; margin-left: auto; margin-right: auto; }
  .lp-hero-cta { justify-content: center; }
  .lp-hero-trust { justify-content: center; }
  .lp-hero-image { max-width: 600px; margin: 0 auto; }
  
  .lp-features-grid { grid-template-columns: repeat(2, 1fr); }
  .lp-showcase-grid { grid-template-columns: 1fr; }
  .lp-showcase-grid[style] { direction: ltr !important; }
}

@media (max-width: 768px) {
  .lp-hero-title { font-size: 40px; letter-spacing: -1px; }
  .lp-section-title { font-size: 30px; }
  .lp-features-grid { grid-template-columns: 1fr; }
  .lp-stats { grid-template-columns: repeat(2, 1fr); }
  .lp-nav-links a:not(.btn) { display: none; }
  .lp-footer-inner { flex-direction: column; }
  .lp-hero-cta { flex-direction: column; align-items: stretch; }
  .lp-cta-title { font-size: 28px; }
  .lp-step { flex-direction: column; }
}
`;

export default LandingPage;
