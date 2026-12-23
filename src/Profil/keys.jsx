import { useState } from 'react';
import './api.css';
import { useSub } from '../../useStates/useSub';
import { api } from '../interceptor';
import { useQueryClient } from '@tanstack/react-query';
import { BackendError } from '../errors';

export const Keys = () => {
  const [freshKey, setFreshKey] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [revokingKeys, setRevokingKeys] = useState([]);
  const [backendError, setBackendError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isToppingUp, setIsToppingUp] = useState(false);

  const [topUpAmount, setTopUpAmount] = useState(10);

  const queryClient = useQueryClient();
  const { sub } = useSub();

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await queryClient.refetchQueries({ queryKey: ['subData'] });
    } catch (err) {
      console.log(err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleRevoke = async (e, keyAlias) => {
    e.preventDefault();
    setRevokingKeys((prev) => [...prev, keyAlias]);

    try {
      await api.post('/revokeKey', { alias: keyAlias });
      await queryClient.refetchQueries({ queryKey: ['subData'] });
    } catch (err) {
      console.log(err);
    } finally {
      setRevokingKeys((prev) => prev.filter((alias) => alias !== keyAlias));
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setBackendError(null);
    setFreshKey('');
    setCopiedKey(false);

    const key_alias = e.target.keyAlias.value.trim();
    const max_budget = e.target.maxBudget.value;
    const days = e.target.expiryDays.value;

    setIsCreating(true);

    try {
      const response = await api.post('/createApiKey', {
        days: Number(days),
        budget: Number(max_budget),
        alias: key_alias,
      });

      if (response.data?.key) {
        setFreshKey(response.data.key);
      }
      await queryClient.refetchQueries({ queryKey: ['subData'] });
      e.target.reset();
    } catch (err) {
      console.log(err.response);
      setBackendError(
        err.response?.data?.message || 'Failed to create API key. Please try again.'
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleCopyFreshKey = async () => {
    if (!freshKey) return;
    try {
      await navigator.clipboard.writeText(freshKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } catch {
      setCopiedKey(false);
    }
  };

  const handlePurchase = async (price) => {
    setBackendError(null);
    setIsToppingUp(true);
    try {
      const response = await api.post('/createOrder', { amount: Number(price) });
      if (response.data?.url) {
        window.location.assign(response.data.url);
      }
    } catch (err) {
      setBackendError(
        err.response?.data?.message || 'Could not start top-up checkout.'
      );
    } finally {
      setIsToppingUp(false);
    }
  };

  const spendVal = Number(sub?.spend ?? 0);
  const baseVal = Number(sub?.base || 0);
  const usagePct = baseVal > 0 ? Math.min(100, Math.max(0, (spendVal / baseVal) * 100)) : 0;
  const keysList = Array.isArray(sub?.api_keys_data) ? sub.api_keys_data : [];

  return (
    <div className="kx-shell">
      <div className="kx-inner">
        <header className="kx-header">
          <div>
            <h2 className="kx-title">API Keys &amp; IDE Access</h2>
            <p className="kx-subtitle">
              Manage your keys for external IDEs (Roo Code, Cursor, Continue), track spend, and
              add extra balance when needed.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            className="kx-btn kx-btn-ghost"
            disabled={isRefreshing}
          >
            {isRefreshing ? 'Refreshing…' : '🔄 Refresh Data'}
          </button>
        </header>

        {freshKey && (
          <div className="kx-secret-banner" role="status">
            <div className="kx-secret-copy">
              <strong>New API Key Created — copy it now!</strong>
              <span>For security reasons, this full key is shown only once.</span>
              <code className="kx-secret-value">{freshKey}</code>
            </div>
            <button
              type="button"
              onClick={handleCopyFreshKey}
              className="kx-btn kx-btn-primary kx-btn-sm"
            >
              {copiedKey ? '✓ Copied' : 'Copy Key'}
            </button>
          </div>
        )}

        <div className="kx-grid">
          {/* BAL OSZLOP: Használati sáv, Top-Up és Aktív kulcsok */}
          <div className="kx-col-primary">
            <section className="kx-card">
              <div className="kx-usage-top">
                <span className="kx-label">Total All-Time Usage</span>
                <div className="kx-usage-readout">
                  <strong className="kx-usage-current">${spendVal.toFixed(3)}</strong>
                  <span className="kx-usage-cap">/ ${baseVal} Max</span>
                </div>
              </div>
              <div className="kx-meter-track">
                <div className="kx-meter-fill" style={{ width: `${usagePct}%` }} />
              </div>
            </section>

            <section className="kx-card kx-spaced">
              <h3 className="kx-card-title">💰 Top Up Balance</h3>
              <p className="kx-card-hint">
                Add extra balance for online chat and IDE API usage. One-time payment, no daily or
                weekly caps.
              </p>

              <div className="kx-topup-row">
                <div className="kx-field kx-field-grow">
                  <label className="kx-label" htmlFor="topUpInput">
                    Amount to add ($)
                  </label>
                  <input
                    id="topUpInput"
                    className="kx-input"
                    type="number"
                    min="1"
                    step="1"
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(Number(e.target.value))}
                  />
                </div>

                {topUpAmount >= 1 && (
                  <button
                    type="button"
                    className="kx-btn kx-btn-primary kx-topup-cta"
                    onClick={() => handlePurchase(topUpAmount)}
                    disabled={isToppingUp}
                  >
                    {isToppingUp ? 'Redirecting…' : `Top up $${topUpAmount}`}
                  </button>
                )}
              </div>
            </section>

            <section className="kx-spaced">
              <div className="kx-list-head">
                <h3 className="kx-section-heading">Active API Keys</h3>
                <span className="kx-count-pill">{keysList.length}</span>
              </div>

              <div className="kx-keys-stack">
                {keysList.length > 0 ? (
                  keysList.map((keyItem) => {
                    const isThisRevoking = revokingKeys.includes(keyItem.alias);
                    const cleanAlias = keyItem.alias?.split('userid')[0] || keyItem.alias;

                    return (
                      <article key={keyItem.key_name || keyItem.alias} className="kx-key-card">
                        <form onSubmit={(e) => handleRevoke(e, keyItem.alias)}>
                          <div className="kx-key-top">
                            <div className="kx-key-meta">
                              <span className="kx-key-alias">{cleanAlias}</span>
                              <code className="kx-key-id">{keyItem.key_name}</code>
                            </div>
                            <span className="kx-days-badge">{keyItem.diffDays} days left</span>
                          </div>

                          <div className="kx-key-metrics">
                            <div className="kx-metric-box">
                              <span>Used</span>
                              <strong>${Number(keyItem.spend ?? 0).toFixed(2)}</strong>
                            </div>
                            <div className="kx-metric-box">
                              <span>Max budget</span>
                              <strong>${keyItem.max_budget}</strong>
                            </div>
                          </div>

                          <div className="kx-key-foot">
                            <button
                              type="submit"
                              className="kx-btn kx-btn-danger kx-btn-sm"
                              disabled={isThisRevoking}
                            >
                              {isThisRevoking ? 'Revoking…' : 'Revoke Key'}
                            </button>
                          </div>
                        </form>
                      </article>
                    );
                  })
                ) : (
                  <div className="kx-empty">
                    <p className="kx-empty-title">No active API keys yet</p>
                    <p className="kx-empty-copy">
                      Create a key on the right to connect your IDE or scripts.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* JOBB OSZLOP: Új kulcs létrehozása és IDE Tutorial */}
          <aside className="kx-col-side">
            <section className="kx-card">
              <h3 className="kx-card-title">Create New API Key</h3>
              <form id="createKeyForm" className="kx-form" onSubmit={handleCreate}>
                <div className="kx-field">
                  <label className="kx-label" htmlFor="keyAlias">
                    Key Name / Alias
                  </label>
                  <input
                    className="kx-input"
                    id="keyAlias"
                    type="text"
                    placeholder="ex. cursor-work-laptop"
                    required
                    disabled={isCreating}
                  />
                </div>

                <div className="kx-field-pair">
                  <div className="kx-field">
                    <label className="kx-label" htmlFor="maxBudget">
                      Max Budget ($)
                    </label>
                    <input
                      className="kx-input"
                      id="maxBudget"
                      type="number"
                      step="1"
                      min="1"
                      defaultValue="10"
                      required
                      disabled={isCreating}
                    />
                  </div>

                  <div className="kx-field">
                    <label className="kx-label" htmlFor="expiryDays">
                      Expiry (Days)
                    </label>
                    <input
                      className="kx-input"
                      id="expiryDays"
                      type="number"
                      step="1"
                      min="1"
                      defaultValue="30"
                      required
                      disabled={isCreating}
                    />
                  </div>
                </div>

                <p className="kx-warn">
                  The secret key is shown only once upon creation and cannot be viewed again later.
                </p>

                <BackendError error={backendError} />

                <button
                  type="submit"
                  className="kx-btn kx-btn-primary kx-btn-block"
                  disabled={isCreating}
                >
                  {isCreating ? 'Creating Key…' : 'Create Key'}
                </button>
              </form>
            </section>

            <section className="kx-card kx-spaced">
              <h3 className="kx-card-title">🔌 IDE Integration Guide</h3>
              <p className="kx-card-hint">
                OpenAI-compatible endpoint powered by LiteLLM. Works with Roo Code, Cursor,
                Continue, and custom clients. Claude and GPT models share the same API key and balance.
              </p>

              <div className="kx-guide-block">
                <h4 className="kx-guide-sub">1. Connection Settings</h4>
                <ul className="kx-guide-list">
                  <li>
                    <strong>Provider:</strong> <code>OpenAI</code>{' '}
                    <span>(select OpenAI-compatible format)</span>
                  </li>
                  <li>
                    <strong>Base URL:</strong> <code>https://www.cloudifytalk.com/ide</code>{' '}
                    <span>(if its nesessary include /v1)</span>
                  </li>
                  <li>
                    <strong>API Key:</strong> <span>Paste your generated key</span>
                  </li>
                  <li>
                    <strong>Model:</strong> <span>Use any model ID from the list below</span>
                  </li>
                </ul>
              </div>

              <div className="kx-guide-block">
                <h4 className="kx-guide-sub">2. Available Models</h4>
                <div className="kx-tip" role="note">
                  <strong>Tip: use a router for the best price.</strong>
                  <span>
                    <code>smart-router</code> and <code>smart-router-gpt</code> pick the most cost-effective
                    model that can handle each request and use prompt caching, which is how you reach up to
                    ~50% below list API pricing.* Picking a specific model directly gives you full control, but
                    not the best rate.
                  </span>
                </div>

                {MODEL_GROUPS.map((group) => (
                  <div key={group.title} className="kx-model-group">
                    <h5 className="kx-model-group-title">{group.title}</h5>
                    <ul className="kx-model-guide">
                      {group.models.map((m) => (
                        <li key={m.id}>
                          <code>{m.id}</code>
                          <span>{m.desc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

                <p className="kx-card-hint kx-model-note">
                  When your balance runs out, requests continue on <code>claude-haiku</code> or{' '}
                  <code>gpt-5.4-nano</code> with a bonus allowance, depending on the model family you use.
                </p>
                <p className="kx-card-hint kx-model-note">
                  *Compared with list API pricing. Savings depend on your usage and the type of requests.
                </p>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
};

const MODEL_GROUPS = [
  {
  title: 'Auto routing · best pricing',
    models: [
      {
        id: 'smart-router',
        desc: 'Routes each request to the right Claude model. Best pricing we offer: up to ~50% below list price.*',
      },
      {
        id: 'smart-router-gpt',
        desc: 'Routes each request to the right GPT model. Best pricing we offer: up to ~50% below list price.*',
      },
    ],
  },
  {
    title: 'Claude',
    models: [
      { id: 'claude-fable-5-1', desc: 'Most capable tier for long-running agentic work and the hardest problems.' },
      { id: 'claude-opus-5-6', desc: 'Deep reasoning for complex logic and multi-file debugging.' },
      { id: 'claude-sonnet-5-6', desc: 'Balanced speed and capability for everyday coding.' },
      { id: 'claude-haiku-5-5', desc: 'Fast, low-cost model for quick queries and fallback.' },
    ],
  },
  {
    title: 'GPT',
    models: [
      { id: 'gpt-6.2-sol', desc: 'Latest-generation GPT for demanding coding and analysis.' },
      { id: 'gpt-6.2-astra', desc: 'Latest-generation GPT for general-purpose work.' },
      { id: 'gpt-6.1-terra', desc: 'Strong all-round GPT for coding, writing, and tool use.' },
      { id: 'gpt-6-luna', desc: 'Efficient GPT for everyday tasks.' },
      { id: 'gpt-5.5-pro', desc: 'Deep reasoning for complex, multi-step problems.' },
      { id: 'gpt-5.5', desc: 'Capable GPT for coding, analysis, and tool use.' },
      { id: 'gpt-5.4-mini', desc: 'Balanced speed and cost for everyday tasks.' },
      { id: 'gpt-5.4-nano', desc: 'Fastest and cheapest GPT, also used as fallback.' },
    ],
  },
];