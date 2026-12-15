import { useState } from 'react';
import { Shield } from '../Shield/Shield';
import { AccountSettings } from './AccoutnSettings';
import { Sub } from './Subscription';
import './edit.css';

export const EditProfilePage = () => {
  const [activeTab, setActiveTab] = useState('acc');

  return (
    <div className="cset-shell">
      <div className="cset-inner">
        <header className="cset-header">
          <div>
            <h1 className="cset-title">Settings</h1>
            <p className="cset-subtitle">
              Manage your profile details, security, and monthly subscription.
            </p>
          </div>

          <nav className="cset-tabs" role="tablist" aria-label="Settings sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'acc'}
              className={`cset-tab ${activeTab === 'acc' ? 'cset-tab--active' : ''}`}
              onClick={() => setActiveTab('acc')}
            >
              Account Settings
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'sub'}
              className={`cset-tab ${activeTab === 'sub' ? 'cset-tab--active' : ''}`}
              onClick={() => setActiveTab('sub')}
            >
              Subscription
            </button>
          </nav>
        </header>

        <div className="cset-content">
          {activeTab === 'acc' && (
            <Shield className="acc-shield">
              <AccountSettings className="acc-shield" />
            </Shield>
          )}
          {activeTab === 'sub' && (
            <Shield>
              <Sub />
            </Shield>
          )}
        </div>
      </div>
    </div>
  );
};