import React, { useState, useRef, useEffect } from 'react';
import './model.css';

export const ALLOWED_MODELS = [
  'gpt-6-luna',
  'gpt-6.2-astra',
  'gpt-6.2-sol',
  'gpt-6.1-terra',
  'gpt-5.4-nano',
  'gpt-5.4-mini',
  'gpt-5.5',
  'gpt-5.5-pro',
  'claude-haiku-5-5',
  'claude-sonnet-5-5',
  'claude-fable-5-1',
  'claude-opus-5-5',
];

const EFFORT_ORDER = ['low', 'medium', 'high', 'max'];

const MODEL_GROUPS = {
  claude: [
    {
      id: 'claude-haiku-5-5',
      label: 'Claude Haiku 5.5',
      desc: 'Fast, cost-effective everyday responses',
      efforts: ['low', 'medium', 'high', 'max'],
    },
    {
      id: 'claude-sonnet-5-6',
      label: 'Claude Sonnet 5.6',
      desc: 'Balanced coding and analysis',
      efforts: ['low', 'medium', 'high', 'max'],
    },
    {
      id: 'claude-fable-5-1',
      label: 'Claude Fable 5.1',
      desc: 'Creative and flexible text generation',
      efforts: ['low', 'medium', 'high', 'max'],
    },
    {
      id: 'claude-opus-5-6',
      label: 'Claude Opus 5.6',
      desc: 'Complex, deep reasoning tasks',
      efforts: ['low', 'medium', 'high', 'max'],
    },
  ],
  gpt: [
    {
      id: 'gpt-6-luna',
      label: 'GPT-6 Luna',
      desc: 'General-purpose GPT-6 model',
      efforts: ['low', 'medium', 'high', 'max'],
    },
    {
      id: 'gpt-6.2-astra',
      label: 'GPT-6.2 Astra',
      desc: 'Advanced reasoning and coding',
      efforts: ['low', 'medium', 'high', 'max'],
    },
    {
      id: 'gpt-6.2-sol',
      label: 'GPT-6.2 Sol',
      desc: 'Fast and balanced responses',
      efforts: ['low', 'medium', 'high', 'max'],
    },
    {
      id: 'gpt-6.1-terra',
      label: 'GPT-6.1 Terra',
      desc: 'Reliable everyday tasks',
      efforts: ['low', 'medium', 'high', 'max'],
    },
    {
      id: 'gpt-5.4-nano',
      label: 'GPT-5.4 Nano',
      desc: 'Fastest, lowest-cost lightweight tasks',
      efforts: ['low', 'medium', 'high'],
    },
    {
      id: 'gpt-5.4-mini',
      label: 'GPT-5.4 Mini',
      desc: 'Cost-effective, fast general model',
      efforts: ['low', 'medium', 'high'],
    },
    {
      id: 'gpt-5.5',
      label: 'GPT-5.5',
      desc: 'Balanced GPT-5.5 model',
      efforts: ['low', 'medium', 'high'],
    },
    {
      id: 'gpt-5.5-pro',
      label: 'GPT-5.5 Pro',
      desc: 'Maximum accuracy GPT-5.5 variant',
      efforts: ['medium', 'high', 'max'],
    },
  ],
};

const EFFORT_LEVELS = [
  { value: 'low', label: 'Low', desc: 'Faster, shorter reasoning' },
  { value: 'medium', label: 'Medium', desc: 'Balanced trade-off' },
  { value: 'high', label: 'High', desc: 'More thorough reasoning' },
  { value: 'max', label: 'Max', desc: 'Deepest reasoning budget' },
];

const ALL_MODELS = [...MODEL_GROUPS.claude, ...MODEL_GROUPS.gpt];

function getSupportedEfforts(modelId) {
  const model = ALL_MODELS.find((m) => m.id === modelId);
  return model?.efforts || EFFORT_ORDER;
}

// A kiválasztott effortot a legközelebbi támogatott szintre igazítja
function resolveEffort(effort, supported) {
  if (supported.includes(effort)) return effort;
  const target = EFFORT_ORDER.indexOf(effort);
  return supported.reduce((best, cur) => {
    const dBest = Math.abs(EFFORT_ORDER.indexOf(best) - target);
    const dCur = Math.abs(EFFORT_ORDER.indexOf(cur) - target);
    return dCur < dBest ? cur : best;
  }, supported[0]);
}

export default function ModelDropdown({
  selectedModel,
  setSelectedModel,
  selectedEffort = 'medium',
  setSelectedEffort,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(
    selectedModel?.startsWith('gpt-') ? 'gpt' : 'claude'
  );
  const dropdownRef = useRef(null);

  const supportedEfforts = getSupportedEfforts(selectedModel);

  useEffect(() => {
    if (selectedModel?.startsWith('gpt-')) {
      setActiveTab('gpt');
    } else if (selectedModel?.startsWith('claude-')) {
      setActiveTab('claude');
    }
  }, [selectedModel]);

  // Modellváltáskor ha az effort nem elérhető, automatikusan átáll
  useEffect(() => {
    if (!setSelectedEffort) return;
    const fixed = resolveEffort(selectedEffort, supportedEfforts);
    if (fixed !== selectedEffort) {
      setSelectedEffort(fixed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedModel]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    const groupModels = MODEL_GROUPS[tab] || MODEL_GROUPS.claude;
    const belongsToTab = groupModels.some((m) => m.id === selectedModel);
    if (!belongsToTab && groupModels[0]) {
      setSelectedModel(groupModels[0].id);
    }
  };

  const currentModelObj =
    ALL_MODELS.find((m) => m.id === selectedModel) || {
      id: selectedModel,
      label: selectedModel || 'Select model',
      desc: '',
    };

  const effectiveEffort = resolveEffort(selectedEffort, supportedEfforts);
  const currentEffortObj =
    EFFORT_LEVELS.find((e) => e.value === effectiveEffort) || EFFORT_LEVELS[1];

  const visibleModels = MODEL_GROUPS[activeTab] || MODEL_GROUPS.claude;

  return (
    <div className="dropdown-container" ref={dropdownRef}>
      {isOpen && (
        <div className="dropdown-menu" role="menu">
          {/* Claude / GPT tabs */}
          <div className="model-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'claude'}
              className={`model-tab ${activeTab === 'claude' ? 'active' : ''}`}
              onClick={() => handleTabSwitch('claude')}
            >
              Claude
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'gpt'}
              className={`model-tab ${activeTab === 'gpt' ? 'active' : ''}`}
              onClick={() => handleTabSwitch('gpt')}
            >
              GPT
            </button>
          </div>

          <div className="dropdown-section-label">Model</div>

          {visibleModels.map((model) => (
            <div
              key={model.id}
              role="menuitemradio"
              aria-checked={selectedModel === model.id}
              className={`dropdown-item ${selectedModel === model.id ? 'selected' : ''}`}
              onClick={() => {
                setSelectedModel(model.id);
                setIsOpen(false);
              }}
            >
              <span className="checkmark">{selectedModel === model.id && '✓'}</span>
              <div className="item-text">
                <div className="item-title">{model.label}</div>
                {model.desc && <div className="item-desc">{model.desc}</div>}
              </div>
            </div>
          ))}

          <div className="dropdown-divider" />
          <div className="dropdown-section-label">Reasoning effort</div>

          {EFFORT_LEVELS.map((effort) => {
            const available = supportedEfforts.includes(effort.value);
            const isSelected = effectiveEffort === effort.value;
            return (
              <div
                key={effort.value}
                role="menuitemradio"
                aria-checked={isSelected}
                aria-disabled={!available}
                title={available ? undefined : 'Not available for this model'}
                className={`dropdown-item ${isSelected ? 'selected' : ''} ${
                  available ? '' : 'disabled'
                }`}
                onClick={() => {
                  if (!available || !setSelectedEffort) return;
                  setSelectedEffort(effort.value);
                  setIsOpen(false);
                }}
              >
                <span className="checkmark">{isSelected && '✓'}</span>
                <div className="item-text">
                  <div className="item-title">{effort.label}</div>
                  <div className="item-desc">
                    {available ? effort.desc : 'Not available for this model'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        className={`dropdown-toggle ${isOpen ? 'open' : ''}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="toggle-model">{currentModelObj.label}</span>
        <span className="toggle-effort">{currentEffortObj.label}</span>
        <svg className="toggle-chevron" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 10l5 5 5-5z" fill="currentColor" />
        </svg>
      </button>
    </div>
  );
}