import { useState } from 'react';
import './AvailableModels.css';
import { useModels } from '../../useStates/useModels';

const DESCRIPTIONS = {
  'smart-router': 'Routes each request to the right Claude model.',
  'smart-router-gpt': 'Routes each request to the right GPT model.',
  'claude-fable-5-1': 'Most capable tier for long-running agentic work.',
  'claude-opus-5-6': 'Deep reasoning for complex logic and multi-file debugging.',
  'claude-sonnet-5-6': 'Balanced speed and capability for everyday coding.',
  'claude-haiku-5-5': 'Fast, low-cost model for quick queries.',
  'gpt-6.2-sol': 'Demanding coding and analysis.',
  'gpt-6.2-astra': 'General-purpose work.',
  'gpt-6.1-terra': 'Coding, writing, and tool use.',
  'gpt-6-luna': 'Efficient for everyday tasks.',
  'gpt-5.5-pro': 'Complex, multi-step problems.',
  'gpt-5.5': 'Coding, analysis, and tool use.',
  'gpt-5.4-mini': 'Balanced speed and cost.',
  'gpt-5.4-nano': 'Fastest and cheapest GPT.',
};

const GROUPS = [
  { title: 'Auto routing', match: (id) => id.includes('router') },
  { title: 'Claude', match: (id) => id.includes('claude') },
  { title: 'GPT', match: (id) => id.includes('gpt') },
  { title: 'Other', match: () => true },
];

// Elfogad sima stringet és { model_name, available_effort } objektumot is
function normalize(list) {
  const byId = new Map();
  for (const item of list) {
    const id = typeof item === 'string' ? item : item.model_name;
    if (id) byId.set(id, { id, efforts: item.available_effort ?? [] });
  }
  return [...byId.values()];
}

function groupModels(models) {
  const groups = GROUPS.map((g) => ({ ...g, models: [] }));
  for (const model of models) {
    groups.find((g) => g.match(model.id)).models.push(model);
  }
  return groups.filter((g) => g.models.length > 0);
}

export function AvailableModels() {
  const { data, error, isLoading } = useModels();
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState('');

  const all = normalize(data?.models ?? []);
  const search = query.trim().toLowerCase();
  const groups = groupModels(all.filter((m) => m.id.toLowerCase().includes(search)));

  const copy = async (id) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(id);
      setTimeout(() => setCopied(''), 2000);
    } catch {
      setCopied('');
    }
  };

  function getDescription(id) {
    if (DESCRIPTIONS[id]) return DESCRIPTIONS[id];
    if (id.includes('router')) return 'Picks a suitable model for each request.';
    if (id.includes('opus')) return 'Claude model for complex reasoning and coding.';
    if (id.includes('sonnet')) return 'Claude model balancing speed and capability.';
    if (id.includes('haiku')) return 'Fast Claude model for simple tasks.';
    if (id.includes('claude')) return 'Claude model for general use.';
    if (id.includes('mini') || id.includes('nano')) return 'Smaller, faster GPT model.';
    if (id.includes('gpt')) return 'GPT model for general use.';
    return 'General-purpose model.';
  }

  return (
    <section className="kx-card kx-models">
      <div className="kx-models-head">
        <div className="kx-list-head">
          <h3 className="kx-section-heading">Available Models</h3>
          <span className="kx-count-pill">{all.length}</span>
        </div>
        <input
          type="search"
          className="kx-input kx-models-search"
          placeholder="Search models…"
          aria-label="Search models"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {isLoading && <p className="kx-card-hint">Loading models…</p>}
      {error && <p className="kx-card-hint">Could not load models. Please reload the page.</p>}
      {!isLoading && !error && groups.length === 0 && (
        <p className="kx-card-hint">No models found.</p>
      )}

      {groups.map((group) => (
        <div key={group.title} className="kx-models-group">
          <h4 className="kx-models-group-title">{group.title}</h4>
          <ul className="kx-models-grid">
            {group.models.map(({ id, efforts }) => (
              <li key={id} className="kx-model-item">
                <div className="kx-model-top">
                  <code className="kx-model-id">{id}</code>
                  <button type="button" className="kx-btn kx-btn-ghost kx-btn-sm" onClick={() => copy(id)}>
                    {copied === id ? '✓ Copied' : 'Copy'}
                  </button>
                </div>
                {<p className="kx-model-desc">{getDescription(id)}</p>}
                {efforts.length > 0 && (
                  <div className="kx-model-efforts" aria-label="Reasoning effort levels">
                    {efforts.map((e) => (
                      <span key={e} className="kx-model-effort">{e}</span>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
