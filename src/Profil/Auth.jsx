import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { api } from '../interceptor';
import { BackendError } from '../errors';
import { useAuth } from '../main';
import './auth.css';

const authSchema = z.object({
  auth: z
    .string()
    .length(6, 'A 6-digit code is required!')
    .regex(/^[0-9]+$/, 'Only numbers are allowed!'),
});

export const Auth = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { setIsLogedIn } = useAuth();
  const [searchParams] = useSearchParams();

  const [backendError, setBackendError] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isSending, setIsSending] = useState(false);

  const action = searchParams.get('action');
  const targetEmail = searchParams.get('email');
  const isDeleteAction = action === 'delete_account';

  // 1. Az oldal betöltésekor ellenőrizzük, van-e aktív újraküldési korlát
  useEffect(() => {
    const expiresAt = localStorage.getItem('resend_expires_at');
    if (!expiresAt) return;

    const remaining = Math.round((parseInt(expiresAt, 10) - Date.now()) / 1000);
    if (remaining > 0) {
      setSecondsLeft(remaining);
    } else {
      localStorage.removeItem('resend_expires_at');
    }
  }, []);

  // 2. A visszaszámláló időzítő
  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = setInterval(() => {
      const expiresAt = localStorage.getItem('resend_expires_at');
      if (!expiresAt) {
        setSecondsLeft(0);
        return;
      }

      const remaining = Math.round((parseInt(expiresAt, 10) - Date.now()) / 1000);
      if (remaining <= 0) {
        setSecondsLeft(0);
        localStorage.removeItem('resend_expires_at');
      } else {
        setSecondsLeft(remaining);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft > 0]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(authSchema),
  });

  const resend = async () => {
    setBackendError(null);
    setIsSending(true);

    try {
      if (isDeleteAction) {
        await api.put('/delete');
      } else {
        await api.put('/updateEmail', { email: targetEmail });
      }

      const expiresAt = Date.now() + 60000;
      localStorage.setItem('resend_expires_at', String(expiresAt));
      setSecondsLeft(60);
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Could not resend verification code.';
      setBackendError(msg);
      console.error(msg);
    } finally {
      setIsSending(false);
    }
  };

  const sendCode = async (data) => {
    setBackendError(null);

    try {
      if (isDeleteAction) {
        await api.delete('/deleteConfirm', { data: { code: data.auth } });
      } else {
        const response = await api.put('/updateEmailConfirm', {
          code: data.auth,
        });
        console.log(response.data?.message);
      }

      localStorage.removeItem('resend_expires_at');
      setIsLogedIn(false);
      queryClient.clear();
      navigate('/');
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Invalid or expired verification code.';
      setBackendError(msg);
    }
  };

  return (
    <div className="ca-shell">
      <div className="ca-card">
        <div className="ca-head">
          <span
            className={`ca-pill ${isDeleteAction ? 'ca-pill--danger' : ''}`}
          >
            {isDeleteAction ? 'Account Deletion' : 'Email Verification'}
          </span>
          <h1 className="ca-title">Check your email</h1>
          <p className="ca-desc">
            {isDeleteAction ? (
              <>
                We sent a 6-digit confirmation code to verify permanent account
                deletion. Enter it below to continue.
              </>
            ) : (
              <>
                We sent a 6-digit verification code
                {targetEmail ? (
                  <>
                    {' '}
                    to <strong className="ca-email-highlight">{targetEmail}</strong>
                  </>
                ) : (
                  ' to your email address'
                )}
                . Enter it below to confirm the change.
              </>
            )}
          </p>
        </div>

        <form
          onSubmit={handleSubmit((data) => sendCode(data))}
          className="ca-form"
          noValidate
        >
          <div className="ca-field">
            <label htmlFor="caCodeInput" className="ca-label">
              6-digit verification code
            </label>
            <input
              id="caCodeInput"
              className={`ca-code-input ${
                errors.auth ? 'ca-code-input--error' : ''
              }`}
              type="text"
              placeholder="000000"
              maxLength={6}
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              onKeyDown={(e) => {
                if (e.ctrlKey || e.metaKey) return;
                const allowedKeys = [
                  'Backspace',
                  'Delete',
                  'ArrowLeft',
                  'ArrowRight',
                  'Tab',
                ];
                if (!/^[0-9]$/.test(e.key) && !allowedKeys.includes(e.key)) {
                  e.preventDefault();
                }
              }}
              {...register('auth')}
            />
          </div>

          {errors.auth && (
            <p className="ca-error" role="alert">
              {errors.auth.message}
            </p>
          )}

          <BackendError error={backendError} />

          <button
            disabled={isSubmitting}
            type="submit"
            className={`ca-btn ${
              isDeleteAction ? 'ca-btn--danger' : 'ca-btn--primary'
            }`}
          >
            {isSubmitting
              ? 'Verifying…'
              : isDeleteAction
              ? 'Confirm Account Deletion'
              : 'Verify and Continue'}
          </button>
        </form>

        <div className="ca-resend">
          <span className="ca-resend-label">Didn&apos;t receive the code?</span>
          <button
            type="button"
            onClick={resend}
            disabled={isSending || secondsLeft > 0}
            className="ca-btn ca-btn--ghost"
          >
            {isSending
              ? 'Sending…'
              : secondsLeft > 0
              ? `Resend in ${secondsLeft}s`
              : 'Resend code'}
          </button>
        </div>

        <div className="ca-foot">
          <Link to="/profedit" className="ca-back-link">
            ← Back to settings
          </Link>
        </div>
      </div>
    </div>
  );
};