import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useQueryClient } from '@tanstack/react-query';
import { useUser } from '../../useStates/useUser';
import { api } from '../interceptor';
import './account.css';

const emailSchema = z.object({
  email: z.string().email('Invalid email address format!'),
});

const usernameSchema = z.object({
  username: z.string().trim().min(1, 'Username is required!'),
});

export const AccountSettings = () => {
  const { user, error, isLoading } = useUser();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [submitErrorUser, setSubmitErrorUser] = useState(null);
  const [successUser, setSuccessUser] = useState(false);
  const [submitErrorEmail, setSubmitErrorEmail] = useState(null);
  const [submitErrorReset, setSubmitErrorReset] = useState(null);
  const [successReset, setSuccessReset] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [submitErrorDelete, setSubmitErrorDelete] = useState(null);
  const [isConfirmDelete, setIsConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { isDirty: isDirtyEmail, errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: user?.email || '' },
  });

  const {
    register: registerUsername,
    handleSubmit: handleSubmitUsername,
    reset: resetUsername,
    formState: {
      isDirty: isDirtyUsername,
      errors: errorsUsername,
      isSubmitting: isSubmittingUsername,
    },
  } = useForm({
    resolver: zodResolver(usernameSchema),
    defaultValues: { username: user?.username || '' },
  });

  useEffect(() => {
    if (user) {
      reset({ email: user.email || '' });
      resetUsername({ username: user.username || '' });
    }
  }, [user?.email, user?.username, reset, resetUsername]);

  const onSubmitUser = async (data) => {
    setSubmitErrorUser(null);
    setSuccessUser(false);

    if (!isDirtyUsername) return;

    try {
      await api.put('/updateUsername', { username: data.username });
      await queryClient.invalidateQueries({ queryKey: ['userData'] });
      setSuccessUser(true);
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Could not update username.';
      setSubmitErrorUser(msg);
    }
  };

  const onSubmitEmail = async (data) => {
    setSubmitErrorEmail(null);

    if (!isDirtyEmail) return;

    try {
      await api.put('/updateEmail', { email: data.email });
      navigate(`/authpage?email=${encodeURIComponent(data.email)}`);
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Could not start email update.';
      setSubmitErrorEmail(msg);
    }
  };

  const handleResetPassword = async () => {
    setSubmitErrorReset(null);
    setSuccessReset(false);

    if (!user?.email) {
      setSubmitErrorReset('No e-mail address found for this account.');
      return;
    }

    setIsSendingReset(true);
    try {
      await api.post('/reset');
      setSuccessReset(true);
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Could not send password reset email.';
      setSubmitErrorReset(msg);
    } finally {
      setIsSendingReset(false);
    }
  };

  const deleteAccount = async () => {
    setSubmitErrorDelete(null);
    setIsDeleting(true);

    try {
      await api.put('/delete');
      navigate('/authpage?action=delete_account');
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Could not initiate account deletion.';
      setSubmitErrorDelete(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="cas-shell">
      {error && (
        <div className="cas-card">
          <p className="cas-error" role="alert">
            Unexpected error while loading account data.
          </p>
        </div>
      )}

      {!error && isLoading && (
        <div className="cas-card">
          <p className="cas-loading">Loading account settings…</p>
        </div>
      )}

      {!error && !isLoading && (
        <div className="cas-stack">
          <section className="cas-card">
            <header className="cas-header">
              <span className="cas-kicker">Profile &amp; Security</span>
              <h2 className="cas-title">Account Settings</h2>
              <p className="cas-subtitle">
                Update your display name or change the email address linked to your account.
              </p>
            </header>

            <div className="cas-forms">
              {/* Felhasználónév form */}
              <form
                onSubmit={handleSubmitUsername(onSubmitUser)}
                noValidate
                className="cas-form"
              >
                <div className="cas-field">
                  <label className="cas-label" htmlFor="casUsername">
                    Username
                  </label>
                  <div className="cas-input-row">
                    <input
                      className={`cas-input ${
                        errorsUsername.username ? 'cas-input--error' : ''
                      }`}
                      id="casUsername"
                      type="text"
                      autoComplete="username"
                      {...registerUsername('username')}
                    />
                    <button
                      disabled={isSubmittingUsername || !isDirtyUsername}
                      type="submit"
                      className="cas-btn cas-btn--primary"
                    >
                      {isSubmittingUsername ? 'Saving…' : 'Change Username'}
                    </button>
                  </div>
                </div>

                {(errorsUsername.username || submitErrorUser || successUser) && (
                  <div className="cas-feedback">
                    {errorsUsername.username && (
                      <span className="cas-error" role="alert">
                        {errorsUsername.username.message}
                      </span>
                    )}
                    {submitErrorUser && (
                      <span className="cas-error" role="alert">
                        {submitErrorUser}
                      </span>
                    )}
                    {successUser && (
                      <span className="cas-success" role="status">
                        ✓ Saved successfully
                      </span>
                    )}
                  </div>
                )}
              </form>

              <hr className="cas-divider" />

              {/* Email form */}
              <form
                onSubmit={handleSubmit(onSubmitEmail)}
                noValidate
                className="cas-form"
              >
                <div className="cas-field">
                  <label className="cas-label" htmlFor="casEmail">
                    E-mail address
                  </label>
                  <div className="cas-input-row">
                    <input
                      className={`cas-input ${
                        errors.email ? 'cas-input--error' : ''
                      }`}
                      id="casEmail"
                      type="email"
                      placeholder="example@email.com"
                      autoComplete="email"
                      {...register('email')}
                    />
                    <button
                      type="submit"
                      disabled={isSubmitting || !isDirtyEmail}
                      className="cas-btn cas-btn--primary"
                    >
                      {isSubmitting ? 'Sending code…' : 'Change E-mail'}
                    </button>
                  </div>
                </div>

                {(errors.email || submitErrorEmail) && (
                  <div className="cas-feedback">
                    {errors.email && (
                      <span className="cas-error" role="alert">
                        {errors.email.message}
                      </span>
                    )}
                    {submitErrorEmail && (
                      <span className="cas-error" role="alert">
                        {submitErrorEmail}
                      </span>
                    )}
                  </div>
                )}
              </form>

              <hr className="cas-divider" />

              {/* Reset password */}
              <div className="cas-form">
                <div className="cas-field">
                  <label className="cas-label">Password</label>
                  <div className="cas-action-row">
                    <p className="cas-action-copy">
                      Send a password reset link to{' '}
                      <strong>{user?.email || 'your e-mail address'}</strong>.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetPassword}
                      disabled={isSendingReset || !user?.email}
                      className="cas-btn cas-btn--ghost"
                    >
                      {isSendingReset ? 'Sending…' : 'Reset Password'}
                    </button>
                  </div>

                </div>

                {(submitErrorReset || successReset) && (
                  <div className="cas-feedback">
                    {submitErrorReset && (
                      <span className="cas-error" role="alert">
                        {submitErrorReset}
                      </span>
                    )}
                    {successReset && (
                      <span className="cas-success" role="status">
                        ✓ Reset e-mail sent. Check your inbox.
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Veszélyes zóna */}
          <section className="cas-danger-card">
            <div className="cas-danger-copy">
              <h3 className="cas-danger-title">Delete Account</h3>
              <p className="cas-danger-desc">
                Permanently remove your profile, API keys, and active balance. We will send a
                6-digit verification code to confirm.
              </p>
              {submitErrorDelete && (
                <p className="cas-error" role="alert">
                  {submitErrorDelete}
                </p>
              )}
            </div>

            {!isConfirmDelete ? (
              <button
                type="button"
                onClick={() => setIsConfirmDelete(true)}
                className="cas-btn cas-btn--danger"
              >
                Delete Account
              </button>
            ) : (
              <div className="cas-danger-confirm">
                <button
                  type="button"
                  onClick={() => setIsConfirmDelete(false)}
                  disabled={isDeleting}
                  className="cas-btn cas-btn--ghost"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={deleteAccount}
                  disabled={isDeleting}
                  className="cas-btn cas-btn--danger-solid"
                >
                  {isDeleting ? 'Sending code…' : 'Confirm Delete'}
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
