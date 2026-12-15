import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import 'react-phone-number-input/style.css';
import { useQueryClient } from '@tanstack/react-query';
import { useSub } from '../../useStates/useSub';
import { api } from '../interceptor';
import './subscription.css';

export const Sub = () => {
  const { sub, isLoading, expiryDatestring, diffDays } = useSub();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [backendError, setBackendError] = useState(null);
  const [polling, setPolling] = useState(false);

  const pollIntervalRef = useRef(null);

  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, []);

  const cancel = async () => {
    setBackendError(null);
    try {
      await api.post('/paypal-cancel');
      await queryClient.invalidateQueries({ queryKey: ['subData'] });
    } catch (err) {
      console.error(err);
      setBackendError(
        err.response?.data?.message || 'Could not cancel subscription.'
      );
    }
  };

  const startPolling = () => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
    }

    setPolling(true);
    let attempts = 0;
    const maxAttempts = 60;

    pollIntervalRef.current = setInterval(async () => {
      attempts++;
      try {
        const response = await api.get('/polling');

        if (response.data.message === false) {
          clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;
          setPolling(false);
          alert('Sikeres fizetés! A fiókod aktiválva lett.');
          navigate('/');
        }
      } catch (error) {
        console.error('Hiba a státusz lekérdezésekor', error);
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
        setPolling(false);
      }

      if (attempts >= maxAttempts) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
        setPolling(false);
        alert(
          'A feldolgozás a vártnál tovább tart. Kérlek, frissíts rá az oldalra pár perc múlva!'
        );
      }
    }, 1000);
  };

  const handleChangePlan = async (e) => {
    e.preventDefault()
    if(sub.status !== 'inactive'){

      try {

        const { data } = await api.post('/create-portal');
        console.log(data)
        if (!data?.url) throw new Error('Missing checkout url');

        window.location.assign(data.url); 
        
      } catch (err) {

        console.log(err)

      }

    }else{

      void navigate('/', { state: { scrollToSubscriptions: true } });

    }

  }


  const status = sub?.status ?? 'inactive';
  const isActive = status !== 'inactive';
  const hasExpiry = sub?.expiry !== null && sub?.expiry !== undefined;

  return (
    <div className="csub-shell">
      {polling && (
        <div className="csub-overlay" role="dialog" aria-modal="true">
          <div className="csub-overlay-card">
            <div className="csub-spinner" />
            <h2 className="csub-overlay-title">Finalizing Payment…</h2>
            <p className="csub-overlay-copy">Please do not close this page.</p>
          </div>
        </div>
      )}

      <div className="csub-card">
        <header className="csub-header">
          <span className="csub-kicker">Billing &amp; Allowance</span>
          <h2 className="csub-title">Subscription</h2>
          <p className="csub-subtitle">
            Manage your monthly plan, renewal state, and balance cycle.
          </p>
        </header>

        {isLoading ? (
          <div className="csub-loading-box">Loading subscription status…</div>
        ) : (
          <>
            <div className="csub-status-bar">
              <span className="csub-label">Active status</span>
              <span
                className={`csub-badge ${
                  isActive ? 'csub-badge--active' : 'csub-badge--inactive'
                }`}
              >
                <span className="csub-dot" />
                {status}
              </span>
            </div>

            {hasExpiry && (
              <div className="csub-meta-box">
                <div className="csub-meta-row">
                  <span className="csub-meta-key">Remaining time</span>
                  <strong className="csub-meta-val">{diffDays ?? 0} days</strong>
                </div>

                {expiryDatestring && (
                  <div className="csub-meta-row">
                    <span className="csub-meta-key">Current cycle end</span>
                    <strong className="csub-meta-val">{expiryDatestring}</strong>
                  </div>
                )}

                <div className="csub-meta-row">
                  <span className="csub-meta-key">Upcoming plan</span>
                  {sub?.nextPlan == null ? (
                    <strong className="csub-meta-val csub-val-warn">
                      No upcoming plan
                    </strong>
                  ) : (
                    <strong className="csub-meta-val">{sub.nextPlan}</strong>
                  )}
                </div>
              </div>
            )}

            <div className="csub-actions">
              <button
                href="#subscriptions"
                onClick={handleChangePlan}
                className="csub-btn csub-btn--primary"
              >
                Edit subscription
              </button>

              {isActive && hasExpiry && sub?.renew !== 0 && (
                <button
                  type="button"
                  onClick={() => setIsConfirmOpen(true)}
                  className="csub-btn csub-btn--danger"
                >
                  Cancel subscription
                </button>
              )}

              {sub?.renew === 0 && (
                <button
                  type="button"
                  onClick={() => navigate('/payment')}
                  className="csub-btn csub-btn--ghost"
                >
                  Turn on auto-renew
                </button>
              )}

              {backendError && (
                <p className="csub-error" role="alert">
                  {backendError}
                </p>
              )}
            </div>
          </>
        )}
      </div>

      {isConfirmOpen && (
        <div className="csub-overlay" role="dialog" aria-modal="true">
          <div className="csub-modal">
            <h3 className="csub-modal-title">Cancel subscription?</h3>
            <p className="csub-modal-copy">
              This will cancel your recurring subscription. Any remaining balance
              and extra top-ups follow your plan cycle rules.
            </p>

            <div className="csub-modal-actions">
              <button
                type="button"
                onClick={() => setIsConfirmOpen(false)}
                className="csub-btn csub-btn--ghost"
              >
                Keep plan
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsConfirmOpen(false);
                  cancel();
                  startPolling();
                }}
                className="csub-btn csub-btn--danger"
              >
                Confirm cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};