import React, { useState, useRef, useEffect } from 'react';
import './model.css';
import { useModels } from '../useStates/useModels';

interface Models {
  model_name: string;
  available_effort: string[];
}

type Provider = 'claude' | 'gpt' | 'router' | null;

interface Props {
  selectedModel?: string;
  setSelectedModel: (model: string) => void;
  selectedEffort?: string;
  setSelectedEffort?: (effort: string) => void;
}

const TABS: { id: Provider; label: string }[] = [
  { id: 'claude', label: 'Claude' },
  { id: 'gpt', label: 'GPT' },
  { id: 'router', label: 'ROUTER' },
];

const EFFORT_LEVELS = [
  { value: 'low', label: 'Low', desc: 'Fastest answers' },
  { value: 'medium', label: 'Medium', desc: 'Balanced' },
  { value: 'high', label: 'High', desc: 'Deeper reasoning' },
  { value: 'xhigh', label: 'Extra high', desc: 'For hard problems' },
  { value: 'max', label: 'Max', desc: 'Most thorough, slowest' },
];

// Ha a model_name-ben lehet előtag (pl. "openai/gpt-..."), az includes azt is kezeli
const getProvider = (name = ''): Provider => {

  if(name.includes('router')) { return 'router' }
  if(name.includes('gpt')) { return 'gpt' }
  if(name.includes('claude')) { return 'claude' }

  return null

}


function resolveEffort(effort: string, available: string[]): string {
  if (available.includes(effort)) return effort;
  if (available.includes('medium')) return 'medium';
  return available[0] ?? '';
}

export default function ModelDropdown({
  selectedModel,
  setSelectedModel,
  selectedEffort = 'medium',
  setSelectedEffort,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<Provider>(getProvider(selectedModel));
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { data, error, isLoading: loading } = useModels();
  const models: Models[] = data?.chatModels ?? [];

  const currentModel = models.find((m) => m.model_name === selectedModel);
  const supportedEfforts = currentModel?.available_effort ?? [];
  const effectiveEffort = resolveEffort(selectedEffort, supportedEfforts);
  const effortLabel = EFFORT_LEVELS.find((e) => e.value === effectiveEffort)?.label;
  const visibleModels = models.filter((m) => getProvider(m.model_name) === activeTab);

  useEffect(() => {
    if (selectedModel) setActiveTab(getProvider(selectedModel));
  }, [selectedModel]);

  // Modellváltáskor (és betöltés után) az effort igazítása a modellhez
  useEffect(() => {
    if (!currentModel || !setSelectedEffort) return;
    if (effectiveEffort !== selectedEffort) setSelectedEffort(effectiveEffort);
  }, [currentModel, effectiveEffort, selectedEffort, setSelectedEffort]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!dropdownRef.current?.contains(event.target as Node)) setIsOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleTabSwitch = (tab: Provider) => {
    setActiveTab(tab);
    const group = models.filter((m) => getProvider(m.model_name) === tab);
    if (group.length && !group.some((m) => m.model_name === selectedModel)) {
      setSelectedModel(group[0].model_name);
    }
  };

  return (
    <div className="dropdown-container" ref={dropdownRef}>
      {isOpen && (
        <div className="dropdown-menu" role="menu">
          <div className="model-tabs" role="tablist">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`model-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => handleTabSwitch(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="dropdown-section-label">Model</div>
          {loading && <div className="dropdown-item disabled">Loading...</div>}
          {error && <div className="dropdown-item disabled">Could not load models</div>}

          {visibleModels.map(({ model_name }) => (
            <div
              key={model_name}
              role="menuitemradio"
              aria-checked={selectedModel === model_name}
              className={`dropdown-item ${selectedModel === model_name ? 'selected' : ''}`}
              onClick={() => {
                setSelectedModel(model_name);
              }}
            >
              <span className="checkmark">{selectedModel === model_name && '✓'}</span>
              <div className="item-text">
                <div className="item-title">{model_name}</div>
              </div>
            </div>
          ))}

          {supportedEfforts.length > 0 && (
            <>
              <div className="dropdown-divider" />
              <div className="dropdown-section-label">Reasoning effort</div>

              {EFFORT_LEVELS.filter((e) => supportedEfforts.includes(e.value)).map((effort) => (
                <div
                  key={effort.value}
                  role="menuitemradio"
                  aria-checked={effectiveEffort === effort.value}
                  className={`dropdown-item ${effectiveEffort === effort.value ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedEffort?.(effort.value);
                    setIsOpen(false);
                  }}
                >
                  <span className="checkmark">{effectiveEffort === effort.value && '✓'}</span>
                  <div className="item-text">
                    <div className="item-title">{effort.label}</div>
                    <div className="item-desc">{effort.desc}</div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      <button
        type="button"
        className={`dropdown-toggle ${isOpen ? 'open' : ''}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="toggle-model">
          {selectedModel || (loading ? 'Loading...' : 'Select model')}
        </span>
        {effortLabel && <span className="toggle-effort">{effortLabel}</span>}
        <svg className="toggle-chevron" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 10l5 5 5-5z" fill="currentColor" />
        </svg>
      </button>
    </div>
  );
}