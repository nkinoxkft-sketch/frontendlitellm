import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../main';
import { useUser } from '../../useStates/useUser';
import { useSub } from '../../useStates/useSub';
import { api } from '../interceptor';
import { forwardRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './profil.css';

const logOut = async (setIsLogedIn, queryClient, setCardVisibility) => {
  try {
    setCardVisibility(false);
    setIsLogedIn(false);
    await api.post('/auth/logout');
    queryClient.clear();
  } catch (err) {
    console.log(err);
    setIsLogedIn(true);
  }
};

export const ProfilCard = forwardRef(({ setCardVisibility }, ref) => {
  const nav = useNavigate();
  const { setIsLogedIn } = useAuth();
  const queryClient = useQueryClient();

  const { user, error, isLoading } = useUser();
  const { sub, expiryDatestring, diffDays } = useSub();

  const username = user?.username ?? 'User';
  const email = user?.email ?? '';
  const avatarLetter = username.charAt(0).toUpperCase() || 'U';
  const status = sub?.status;
  const hasActiveSub = Boolean(status && status !== 'inactive');
  const hasExpiry = sub?.expiry !== null && sub?.expiry !== undefined;
  const remainingBalance = Number(sub?.messages ?? 0).toFixed(2);

  return (
    <div ref={ref} className="cp-popup" role="dialog" aria-label="Account menu">
      {error ? (
        <div className="cp-error-box">
          <h3 className="cp-error-title">Unexpected error</h3>
          <p className="cp-error-copy">Could not load account details.</p>
        </div>
      ) : (
        !isLoading && (
          <div className="cp-body">
            <div className="cp-top">
              <div className="cp-user">
                <div className="cp-avatar" aria-hidden="true">
                  {avatarLetter}
                </div>
                <div className="cp-user-meta">
                  <p className="cp-username">{username}</p>
                  {email && <p className="cp-email">{email}</p>}
                </div>
              </div>

              <div className="cp-status-wrap">
                {!hasActiveSub ? (
                  <span className="cp-badge cp-badge--inactive">
                    <span className="cp-dot" />
                    <span>{status || 'No active plan'}</span>
                  </span>
                ) : (
                  <span className="cp-badge cp-badge--active">
                    <span className="cp-dot" />
                    <span>{status}</span>
                  </span>
                )}
              </div>

              {hasExpiry && (
                <div className="cp-panel">
                  <div className="cp-row">
                    <span className="cp-key">Remaining balance</span>
                    <strong className="cp-val cp-val--mono">${remainingBalance}</strong>
                  </div>

                  <div className="cp-row">
                    <span className="cp-key">Remaining time</span>
                    <strong className="cp-val">{diffDays ?? 0} days</strong>
                  </div>

                  {expiryDatestring && (
                    <div className="cp-row">
                      <span className="cp-key">Resets on</span>
                      <strong className="cp-val">{expiryDatestring}</strong>
                    </div>
                  )}

                  <div className="cp-row">
                    <span className="cp-key">Upcoming plan</span>
                    {sub?.nextPlan == null ? (
                      <strong className="cp-val cp-val--warn">None</strong>
                    ) : (
                      <strong className="cp-val">{sub.nextPlan}</strong>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="cp-actions">
              <button
                type="button"
                className="cp-btn cp-btn--secondary"
                onClick={() => {
                  setCardVisibility(false);
                  nav('/profedit');
                }}
              >
                Edit profile
              </button>
              <button
                type="button"
                className="cp-btn cp-btn--danger"
                onClick={() => {
                  logOut(setIsLogedIn, queryClient, setCardVisibility);
                  
                  nav('/');
                }}
              >
                Log out
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
});