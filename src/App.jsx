import { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { ResetPage } from './Auth/forgot';
import { Auth } from './Profil/Auth';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { Payment } from './payment';
import { Dashboard } from './dashboard/dashboard';

import { useSub } from '../useStates/useSub';
import { Keys } from './Profil/keys';
import './App.css';
import { useAuth } from './main';

import { NavBar } from './Navbar/Navbar';
import { Shield } from './Shield/Shield';
import { api } from './interceptor';
import { LoginPage } from './Auth/LoginPage';
import { RegisterPage } from './Auth/RegisterPage';
import { ForgotPage } from './Auth/ForgotPage';
import { EditProfilePage } from './Profil/Editpage';

import './Profil/profil.css';

function App() {
  const [isVisibleNav, setIsVisibleNav] = useState(false);
  const loc = useLocation();

  useEffect(() => {
    if (!loc.state?.scrollToSubscriptions) return;

    const timer = setTimeout(() => {
      const element = document.getElementById('subscriptions');
      if (!element) return;

      console.log('asd');
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 100);

    window.history.replaceState({}, document.title);
    return () => clearTimeout(timer);
  }, [loc]);

  useLayoutEffect(() => {
    const isDashboard = loc.pathname === "/dashboard";
    setIsVisibleNav(!isDashboard);

    document.body.classList.toggle("is-dashboard-route", isDashboard);

    return () => {
      document.body.classList.remove("is-dashboard-route");
    };
  }, [loc.pathname]);

  return (
    <div className='main'>
        {isVisibleNav && <NavBar />}

        <Routes>
            <Route path="/" element={<Main />} />
            <Route path="/about" element={<About />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/payment" element={<Shield><Payment /></Shield>} />
            <Route path="/loginpage" element={<LoginPage />} />
            <Route path="/registerpage" element={<RegisterPage />} />
            <Route path="/forgotpage" element={<ForgotPage />} />
            <Route path="/profedit" element={<Shield><EditProfilePage /></Shield>} />
            <Route path="/authpage" element={<Shield><Auth /></Shield>} />
            <Route path="/reset-password" element={<ResetPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/keys" element={<Shield><Keys /></Shield>} />
          </Routes>
 
    </div>
  );
}

function Main() {

  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const supportRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (supportRef.current && !supportRef.current.contains(event.target)) {
        setIsSupportOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const features = [
    {
      icon: '💬',
      title: 'Online Chat & IDE API Keys',
      text: 'Chat in the web workspace or create API keys for any OpenAI-compatible IDE or tool. Both draw from the same balance.',
    },
    {
      icon: '🧠',
      title: 'Claude and GPT in One Place',
      text: 'Switch between Claude and GPT models in the same chat or through the same API key. One account, one balance, one dashboard.',
    },
    {
      icon: '💸',
      title: 'Up to ~50% Lower Cost Than List Price*',
      text: 'Smart request routing and prompt caching bring your effective cost to roughly half of standard API list pricing. Savings vary by usage and are shown on every message.',
    },
    {
      icon: '♾️',
      title: 'No Daily or Weekly Limits',
      text: 'Use your monthly allowance whenever you want, even in one long session. There are no rolling 5-hour, daily, or weekly caps.',
    },
    {
      icon: '🛟',
      title: 'Never Hard-Stopped',
      text: 'When your monthly allowance runs out, a bonus allowance on Claude Haiku or GPT nano keeps you working. Top up anytime to get the larger models back.',
    },
    {
      icon: '➕',
      title: 'Flexible Top-Ups',
      text: 'Need more before renewal? Add extra balance in a few clicks, no plan change required.',
    },
    {
      icon: '🔑',
      title: 'API Key Dashboard',
      text: 'Create keys with their own spending limit and expiry date, track cost per key, model, and day, and revoke any key instantly.',
    },
  ];

  const models = [
    {
      badge: 'Claude · Always On',
      tone: 'green',
      name: 'Claude Haiku',
      desc: 'Fast and lightweight. Great for quick questions and iteration, and it keeps you working with a bonus allowance after your balance runs out.',
      usage: 'Lowest usage cost · fallback model',
    },
    {
      badge: 'GPT · Always On',
      tone: 'green',
      name: 'GPT nano',
      desc: 'The fastest and cheapest GPT option for short tasks, classification, and quick drafts. It is the fallback model when you are working with GPT and your balance runs out.',
      usage: 'Lowest usage cost · fallback model',
    },
    {
      badge: 'Everyday Coding',
      tone: 'blue',
      name: 'Claude Sonnet',
      desc: 'The best balance of speed and reasoning for features, refactoring, debugging, and technical writing.',
      usage: 'Balanced usage cost',
    },
    {
      badge: 'GPT · General Purpose',
      tone: 'blue',
      name: 'GPT',
      desc: 'OpenAI\'s GPT models for writing, analysis, coding, and tool use, available in the same chat and through the same API keys.',
      usage: 'Varies by model',
    },
    {
      badge: 'Deep Reasoning',
      tone: 'purple',
      name: 'Claude Opus',
      desc: 'For complex architecture, tricky multi-file bugs, and heavy analysis. Our router sends a request here only when the task needs it.',
      usage: 'High usage cost',
    },
    {
      badge: 'Frontier',
      tone: 'purple',
      name: 'Claude Fable',
      desc: 'Our most capable tier for the hardest problems: long-running agentic work, deep research, and demanding engineering tasks.',
      usage: 'Highest usage cost',
    },
  ];

  return (
    <main className="ct-home">
      {/* HERO */}
      <section className="ct-split-hero">
        <div className="ct-split-glow" aria-hidden="true"></div>
        <div className="ct-wrap ct-split-grid">
          <div className="ct-hero-copy">
            <span className="ct-pill">Claude + GPT · Top-ups · Never hard-stopped</span>
            <h1 className="ct-display">
              Claude and GPT models.
              <span className="ct-display-accent"> Up to ~50% lower cost.*</span>
            </h1>
            <p className="ct-hero-lead">
              Chat in your browser or plug into your IDE with API keys, all from one dollar balance
              and across both Claude and GPT models. Smart routing and caching bring your effective
              cost to roughly half of standard API list pricing. There are no daily or weekly
              limits, and when your monthly balance runs out a bonus allowance on Claude Haiku or
              GPT nano keeps you going, or you can top up for more.
            </p>
            <div className="ct-hero-cta">
              <a href="#subscriptions" className="ct-btn ct-btn-primary">View monthly plans</a>
              <a href="#faq" className="ct-btn ct-btn-ghost">How usage & top-ups work</a>
            </div>
          </div>

          <aside className="ct-hero-preview" aria-label="Plan overview">
            <div className="ct-preview-top">
              <span className="ct-preview-dot"></span>
              <span className="ct-preview-label">Example: Pro plan</span>
              <span className="ct-preview-tag">$20 / month</span>
            </div>
            <div className="ct-preview-stat">
              <span className="ct-preview-num">0</span>
              <span className="ct-preview-caption">Daily or weekly usage limits</span>
            </div>
            <ul className="ct-preview-checks">
              <li>Claude and GPT models on one balance</li>
              <li>One balance for online chat and IDE API keys</li>
              <li>Bonus allowance on Haiku or GPT nano after your balance runs out</li>
            </ul>
            <p className="ct-preview-note">
              *Compared with list API pricing. Savings depend on your usage.
            </p>
          </aside>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="ct-band">
        <div className="ct-wrap ct-aside-layout">
          <div className="ct-aside-intro">
            <span className="ct-kicker">How It Works</span>
            <h2 className="ct-h2">One balance for chat, your IDE, Claude, and GPT</h2>
            <p className="ct-muted">
              Whether you chat in the web app or call the API from your editor, and whichever
              model family you pick, usage draws from your monthly allowance and any extra balance
              you add.
            </p>
          </div>

          <div className="ct-feature-stack">
            {features.map((f, idx) => (
              <article key={f.title} className="ct-feature-row">
                <span className="ct-feature-index">0{idx + 1}</span>
                <div className="ct-feature-glyph">{f.icon}</div>
                <div className="ct-feature-content">
                  <h3 className="ct-feature-heading">{f.title}</h3>
                  <p className="ct-feature-copy">{f.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* USAGE & MODELS */}
      <section id="faq" className="ct-band ct-band-alt">
        <div className="ct-wrap">
          <div className="ct-head-row">
            <div>
              <h2 className="ct-h2">How Usage, Savings & Top-Ups Work</h2>
              <p className="ct-muted ct-max-w">
                Every plan adds a monthly dollar allowance that resets each billing cycle. Requests
                are routed to the most cost-effective model that can handle them and use prompt
                caching where possible, so your balance goes further than at list API pricing. We
                show the list price next to what you actually paid on every message. Lighter
                models cost less per request, premium models cost more. You can let the router
                choose, or pick a Claude or GPT model yourself.
              </p>
            </div>
          </div>

          <div className="ct-model-list">
            {models.map((m) => (
              <article key={m.name} className="ct-model-row">
                <div className="ct-model-main">
                  <span className={`ct-chip ct-chip-${m.tone}`}>{m.badge}</span>
                  <h3 className="ct-model-heading">{m.name}</h3>
                  <p className="ct-model-copy">{m.desc}</p>
                </div>
                <div className="ct-model-rate">
                  <span>Usage profile</span>
                  <strong>{m.usage}</strong>
                </div>
              </article>
            ))}
          </div>

          <div className="ct-bonus-banner">
            <div className="ct-bonus-icon">⚡</div>
            <div>
              <h4 className="ct-bonus-title">What happens when your balance runs out?</h4>
              <p className="ct-bonus-text">
                Nothing stops. You continue on Claude Haiku or GPT nano with a bonus allowance,
                depending on the model family you were using, and the interface always shows which
                model is answering. Want the larger models back right away? Top up your balance,
                or wait for your monthly reset.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PLANS */}
      <section id="subscriptions" className="ct-band">
        <div className="ct-wrap">
          <div className="ct-head-row">
            <div>
              <h2 className="ct-h2">Choose a monthly plan</h2>
              <p className="ct-muted">
                Every plan includes online chat, Claude and GPT models, API keys with per-key
                spending limits and expiry dates, no daily or weekly limits, a monthly balance
                reset, a Haiku / GPT nano fallback, and optional top-ups.
              </p>
            </div>
          </div>

          {Array.isArray(subscriptions) && (
            <div className="ct-tier-grid">
              {subscriptions.map((cardItem) => (
                <SubCards
                  key={cardItem.id}
                  title={cardItem.title}
                  price={cardItem.price}
                  desc={cardItem.desc}
                  data={cardItem.data}
                />
              ))}
            </div>
          )}

          <p className="ct-muted ct-plan-note">
            *Savings are measured against standard list API pricing and vary by usage. Model
            availability may change over time. Claude is a trademark of Anthropic and GPT is a
            trademark of OpenAI. We are not affiliated with or endorsed by either company.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="ct-foot">
        <div className="ct-support-dock" ref={supportRef}>
          {isSupportOpen && (
            <div className="ct-support-box">
              <div className="ct-support-online">
                <span className="ct-support-pulse"></span>
                <span>Support Online</span>
              </div>
              <h4 className="ct-support-heading">Need help with billing or API keys?</h4>
              <p className="ct-support-text">
                Questions about plans, top-ups, models, or IDE API keys? Reach out by email.
              </p>
              <div className="ct-support-address">
                <span>Direct email</span>
                <a href="mailto:nkinoxkft@gmail.com">nkinoxkft@gmail.com</a>
              </div>
              <div className="ct-support-sla">
                Typical response time: <strong>under 24h</strong>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsSupportOpen((prev) => !prev)}
            className="ct-support-toggle"
            aria-label="Toggle support"
          >
            <span>💬</span>
            <span>Support</span>
          </button>
        </div>

        <nav className="ct-foot-links">
          <Link to="/about" className="ct-foot-link">About</Link>
          <Link to="/terms" className="ct-foot-link">Terms and Conditions</Link>
          <Link to="/privacy" className="ct-foot-link">Privacy Policy</Link>
          <Link to="/cookie" className="ct-foot-link">Cookie Policy</Link>
        </nav>
      </footer>
    </main>
  );
}

function SubCards({ title, price, desc, data }) {
  const { isLogedIn } = useAuth();
  const { sub, isLoading } = useSub();
  const navigate = useNavigate();

  const handlePruchase = (title, price) => {
    void navigate('/payment', { state: { plan: title, price: price, type: 'not' } });
  };

  const isActivePlan = isLogedIn && sub && sub.nextPlan === title;
  const canChange = isLogedIn && sub && sub.status !== 'inactive' && sub.nextPlan !== title;
  const canPurchase = !isLogedIn || !sub || sub.status === 'inactive';

  const change = async () => {

    try {
      console.log('asd')
      const { data } = await api.post('/create-portal');
      console.log(data)
      if (!data?.url) throw new Error('Missing checkout url');
    
      window.location.assign(data.url); 
      
    } catch (err) {
    
      console.log(err)
    
    }

  }

  return (
    <article className={`ct-tier-card ${isActivePlan ? 'ct-tier-card--active' : ''}`}>
      <header className="ct-tier-top">
        <h3 className="ct-tier-title">{title}</h3>
        <div className="ct-tier-cost">
          ${price}
          <span className="ct-tier-per"> / month</span>
        </div>
        <p className="ct-tier-summary">{desc}</p>
      </header>

      <ul className="ct-tier-perks">
        {data.map((item) => (
          <li key={item} className="ct-tier-perk">{item}</li>
        ))}
      </ul>

      <div className="ct-tier-actions">
        {isLoading && <p className="ct-tier-wait">Loading…</p>}

        {!isLoading && canChange && (
          <button type="button" className="ct-btn ct-btn-secondary ct-btn-wide" onClick={() => change()}>
            Change plan
          </button>
        )}
        {!isLoading && isActivePlan && (
          <button type="button" className="ct-btn ct-btn-current ct-btn-wide">
            Active subscription
          </button>
        )}
        {!isLoading && canPurchase && (
          <button type="button" className="ct-btn ct-btn-secondary ct-btn-wide" onClick={() => handlePruchase(title, price)}>
            Purchase
          </button>
        )}
      </div>
    </article>
  );
}

function About() {
  const details = [
    { label: 'Name', value: 'Nkinox Kft.' },
    { label: 'Registered Office', value: 'Hungary' },
    { label: 'Contact Email', value: 'nkinoxkft@gmail.com' },
    { label: 'Service Scope', value: 'AI Chat & Developer API Platform' },
  ];

  return (
    <div className="ct-info-page">
      <div className="ct-info-wrap">
        <span className="ct-pill">About us</span>
        <h1 className="ct-info-heading">More usage per dollar, without the limits</h1>
        <p className="ct-info-lead">
          We run a monthly AI platform for Claude and GPT models in the browser and in your IDE.
          Smart routing and caching keep your effective cost well below list API pricing, with no
          daily or weekly limits and a Haiku / GPT nano fallback so you are never hard-stopped.
        </p>

        <div className="ct-meta-panel">
          <h2 className="ct-meta-heading">Platform & Company Overview</h2>
          <dl className="ct-meta-list">
            {details.map((d) => (
              <div key={d.label} className="ct-meta-item">
                <dt>{d.label}</dt>
                <dd>{d.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

function Terms() {
  const sections = [
    {
      num: 1,
      title: 'Monthly Plans & Usage Allowance',
      text: 'A monthly plan adds a set dollar usage allowance to your account each billing cycle. Usage is deducted per request depending on the model and the size of the request. Monthly allowances reset every cycle, and there are no daily or weekly limits.',
    },
    {
      num: 2,
      title: 'Models & Third-Party Providers',
      text: 'The service gives access to models from third-party providers, currently Anthropic (Claude) and OpenAI (GPT). Model availability, names, and capabilities may change, and we may add, replace, or retire models. Your use of the service is also subject to the usage policies of the underlying providers.',
    },
    {
      num: 3,
      title: 'Pricing & Savings',
      text: 'Our metered rates are, on average, lower than the providers\' list API prices. Actual savings depend on your usage, are not guaranteed for every request, and are shown in your dashboard and next to each message.',
    },
    {
      num: 4,
      title: 'Bonus Fallback Allowance',
      text: 'When your monthly allowance is used up, requests continue on a lightweight fallback model (Claude Haiku or GPT nano, depending on the model family in use) within a bonus allowance included with your plan. The interface always shows which model is answering. Fallback usage is subject to fair-use and rate limits.',
    },
    {
      num: 5,
      title: 'Extra Balance Top-Ups',
      text: 'You can add extra dollar balance at any time to restore access to all models. [Top-up validity, expiry, and refund terms: to be defined.]',
    },
    {
      num: 6,
      title: 'Online Chat & IDE API Keys',
      text: 'Your balance can be spent in the web chat or through API keys, each with its own spending limit and expiry date. Keep your keys confidential and revoke any compromised key immediately. You are responsible for all usage under your keys.',
    },
    {
      num: 7,
      title: 'Fair Use & Abuse Prevention',
      text: 'We may restrict or suspend accounts for fraudulent payments, chargeback abuse, key sharing, or misuse of the service.',
    },
  ];

  return (
    <div className="ct-info-page">
      <div className="ct-info-wrap ct-legal-wrap">
        <header className="ct-legal-top">
          <span className="ct-pill">Terms of Service</span>
          <h1 className="ct-info-heading">Usage, Billing & Subscription Terms</h1>
          <p className="ct-info-lead">
            Key terms governing monthly plans, usage allowances, models, fallback usage, balance
            top-ups, and API key usage.
          </p>
        </header>

        {sections.map((sec) => (
          <section key={sec.num} className="ct-legal-card">
            <h2 className="ct-legal-title">
              <span className="ct-legal-badge">{sec.num}</span>
              {sec.title}
            </h2>
            <p className="ct-legal-copy">{sec.text}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

function Privacy() {
  return (
    <div className="ct-info-page">
      <div className="ct-info-wrap ct-legal-wrap">
        <header className="ct-legal-top">
          <span className="ct-pill">Privacy</span>
          <h1 className="ct-info-heading">Privacy and Cookies Policy</h1>
          <p className="ct-info-lead">
            [Placeholder: data controller details, what data is processed (account, billing,
            chat content, usage logs), legal bases, retention (including 8-year invoice
            retention), processors such as model providers (Anthropic, OpenAI) and Stripe,
            cookies, and user rights.]
          </p>
        </header>
      </div>
    </div>
  );
}

const subscriptions = [
  {
    id: 1,
    title: "Basic",
    price: "9.99",
    desc: "Everything you need to get started with Claude and GPT, at a price built for everyday use.",
    data: [
      "$9.99 of usable token credit every month",
      "Metered at up to ~50% below list API pricing*, so it stretches to roughly $20 of list-price usage",
      "Access to Claude Haiku, Sonnet, Opus and Fable, plus GPT models",
      "Online chat workspace with saved conversation history",
      "API keys for any IDE or script, drawing from the same balance",
      "Per-key spending limits, expiry dates, and instant revocation",
      "Cost dashboard by key, model, and day",
      "No daily or weekly limits: use your full monthly credit whenever you want",
      "Out of credit? Keep working on Claude Haiku or GPT nano with a plan-based allowance",
      "Top up extra balance anytime, no plan change needed",
      "Markdown and code syntax highlighting",
    ],
  },
  {
    id: 2,
    title: "Pro",
    price: "19.99",
    desc: "More room for developers, creators, and professionals who use AI every day.",
    data: [
      "$19.99 of usable token credit every month",
      "Metered at up to ~50% below list API pricing*, so it stretches to roughly $40 of list-price usage",
      "Access to Claude Haiku, Sonnet, Opus and Fable, plus GPT models",
      "Online chat workspace with saved conversation history",
      "API keys for any IDE or script, drawing from the same balance",
      "Per-key spending limits, expiry dates, and instant revocation",
      "Cost dashboard by key, model, and day",
      "No daily or weekly limits: use your full monthly credit whenever you want",
      "Out of credit? Keep working on Claude Haiku or GPT nano with a larger plan-based allowance",
      "Top up extra balance anytime, no plan change needed",
      "Markdown and code syntax highlighting",
    ],
  },
  {
    id: 3,
    title: "Max",
    price: "119.99",
    desc: "Built for power users and teams with heavy, always-on AI workloads.",
    data: [
      "$119.99 of usable token credit every month",
      "Metered at up to ~50% below list API pricing*, so it stretches to roughly $240 of list-price usage",
      "Access to Claude Haiku, Sonnet, Opus and Fable, plus GPT models",
      "Online chat workspace with saved conversation history",
      "API keys for any IDE or script, drawing from the same balance",
      "Per-key spending limits, expiry dates, and instant revocation",
      "Cost dashboard by key, model, and day",
      "No daily or weekly limits: use your full monthly credit whenever you want",
      "Out of credit? Keep working on Claude Haiku or GPT nano with our biggest plan-based allowance",
      "Top up extra balance anytime, no plan change needed",
      "Markdown and code syntax highlighting",
    ],
  },
];

export default App;