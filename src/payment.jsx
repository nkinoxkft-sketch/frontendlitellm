import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from './interceptor';
import './payment.css';
import './app.css';

export function Payment() {
  const { state } = useLocation();

  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptWithdrawal, setAcceptWithdrawal] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | redirecting | error
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Ha a felhasználó a Stripe oldalról a "vissza" gombbal érkezik, a böngésző
  // gyakran a régi állapotban hozza vissza az oldalt, ezért itt kinullázzuk.
  useEffect(() => {
    const onPageShow = (e) => {
      if (e.persisted) setStatus('idle');
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  if (!state?.plan) {
    return <Navigate to="/" replace />;
  }

  const { plan, price, type } = state;
  const isNew = type === 'not';
  const canPay = acceptTerms && acceptWithdrawal && status !== 'redirecting';

  const handleCheckout = async () => {
    if (!canPay) return;
    setError('');
    setStatus('redirecting');

    try {
      // Az árat a szerver határozza meg a csomag neve alapján, a kliens csak a nevet küldi
      const { data } = await api.post('/create-checkout-session', {
        plan,
        type,
        acceptedTerms: true,
        acceptedWithdrawal: true,
      });

      if (!data?.url) throw new Error('Missing checkout url');

      window.location.assign(data.url); // átirányítás a Stripe oldalra
    } catch (err) {
      setStatus('error');
      setError('We could not start the payment. Please try again in a moment.');
    }
  };

  return (
    <div className="mx-page">
      <div className="mx-page-inner mx-checkout-wrap">
        <button onClick={() => void navigate('/', { state: { scrollToSubscriptions: true } }) } className="mx-back">
          ← Back to plans
        </button>

        <span className="mx-pill">{isNew ? 'New subscription' : 'Plan change'}</span>
        <h1 className="mx-page-title">Complete your purchase</h1>
        <p className="mx-page-lead">
          Review your order and accept the terms. You will be redirected to Stripe to pay securely.
        </p>

        <div className="mx-checkout">
          {/* BAL: összegzés */}
          <section className="mx-summary">
            <h2 className="mx-info-title">Order summary</h2>

            <div className="mx-summary-row">
              <span>Plan</span>
              <strong>{plan}</strong>
            </div>
            <div className="mx-summary-row">
              <span>Billing</span>
              <strong>Monthly</strong>
            </div>
            <div className="mx-summary-row mx-summary-total">
              <span>Total today</span>
              <strong>{price}</strong>
            </div>

            <ul className="mx-summary-perks">
              <li>Monthly credits for chat and API</li>
              <li>No daily or weekly limits</li>
              <li>Spending limits and expiry per API key</li>
            </ul>
          </section>

          {/* JOBB: elfogadás + tovább a Stripe-ra */}
          <section className="mx-pay">
            <h2 className="mx-info-title">Payment</h2>

            <div className="mx-checks">
              <label className={`mx-check ${acceptTerms ? 'mx-check-on' : ''}`}>
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                />
                <span className="mx-check-box" aria-hidden="true"></span>
                <span className="mx-check-label">
                  I have read and accept the{' '}
                  <Link to="/terms" target="_blank" rel="noopener noreferrer">Terms of Service</Link>{' '}
                  and the{' '}
                  <Link to="/privacy" target="_blank" rel="noopener noreferrer">Privacy and Cookies Policy</Link>.
                </span>
              </label>

              <label className={`mx-check ${acceptWithdrawal ? 'mx-check-on' : ''}`}>
                <input
                  type="checkbox"
                  checked={acceptWithdrawal}
                  onChange={(e) => setAcceptWithdrawal(e.target.checked)}
                />
                <span className="mx-check-box" aria-hidden="true"></span>
                <span className="mx-check-label">
                  I agree that the digital service starts immediately, and I acknowledge that I lose my right of withdrawal for credits that have already been used.
                </span>
              </label>
            </div>

            {error && <div className="mx-alert" role="alert">{error}</div>}

            <button
              type="button"
              className="mx-btn mx-btn-primary mx-btn-block mx-btn-lg"
              disabled={!canPay}
              onClick={handleCheckout}
            >
              {status === 'redirecting' ? (
                <>
                  <span className="mx-spinner" aria-hidden="true"></span>
                  Redirecting to Stripe…
                </>
              ) : (
                <>Continue to secure payment →</>
              )}
            </button>

            {!acceptTerms || !acceptWithdrawal ? (
              <p className="mx-paypal-hint mx-hint-below">Please accept both checkboxes to continue.</p>
            ) : null}

            <p className="mx-secure">
              🔒 You will be redirected to Stripe, where your payment is processed securely. We never see your card details.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

/* ============ Sikeres fizetés után ide jön vissza a Stripe ============ */
export function PaymentSuccess() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = params.get('session_id');

  const [state, setState] = useState('loading'); // loading | paid | pending | error

  useEffect(() => {
    if (!sessionId) {
      setState('error');
      return;
    }

    let cancelled = false;
    let tries = 0;

    // A webhook pár másodperccel később is érkezhet, ezért párszor újrapróbáljuk
    const check = async () => {
      try {
        const { data } = await api.get('/payment/session-status', { params: { session_id: sessionId } });
        if (cancelled) return;

        if (data.status === 'paid') {
          setState('paid');
        } else if (tries < 5) {
          tries += 1;
          setTimeout(check, 2000);
        } else {
          setState('pending');
        }
      } catch {
        if (!cancelled) setState('error');
      }
    };

    check();
    return () => { cancelled = true; };
  }, [sessionId]);

  return (
    <div className="mx-page">
      <div className="mx-page-inner">
        <div className="mx-result">
          {state === 'loading' && (
            <>
              <div className="mx-result-icon mx-result-wait"><span className="mx-spinner mx-spinner-dark"></span></div>
              <h1 className="mx-result-title">Confirming your payment…</h1>
              <p className="mx-result-text">This only takes a moment. Please do not close this page.</p>
            </>
          )}

          {state === 'paid' && (
            <>
              <div className="mx-result-icon">✓</div>
              <h1 className="mx-result-title">Payment successful</h1>
              <p className="mx-result-text">
                Your plan is now active. Your credits are ready to use in the workspace and through your API keys.
              </p>
              <button type="button" className="mx-btn mx-btn-primary" onClick={() => navigate('/dashboard')}>
                Go to dashboard
              </button>
            </>
          )}

          {state === 'pending' && (
            <>
              <div className="mx-result-icon mx-result-wait">⏳</div>
              <h1 className="mx-result-title">Payment is being processed</h1>
              <p className="mx-result-text">
                Your payment went through, but activation is taking a bit longer than usual. Your plan will appear in your dashboard shortly.
              </p>
              <button type="button" className="mx-btn mx-btn-dark" onClick={() => navigate('/dashboard')}>
                Go to dashboard
              </button>
            </>
          )}

          {state === 'error' && (
            <>
              <div className="mx-result-icon mx-result-bad">!</div>
              <h1 className="mx-result-title">We could not verify the payment</h1>
              <p className="mx-result-text">
                If money was taken from your account, please contact support and we will sort it out.
              </p>
              <button type="button" className="mx-btn mx-btn-dark" onClick={() => navigate('/')}>
                Back to home
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}