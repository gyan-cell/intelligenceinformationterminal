import { Panel } from './Panel';
import { h, replaceChildren } from '@/utils/dom-utils';

interface SearchResult {
  type: 'narrative' | 'domain' | 'account' | 'hash' | 'ip';
  value: string;
  context: string;
  risk: 'critical' | 'high' | 'medium' | 'low';
}

const RECENT_SEARCHES = [
  'secure-gov-login[.]com', 'Alpha-9', 'N-743', '185.220.101.47', '@TruthWave_News'
];

const QUICK_RESULTS: SearchResult[] = [
  { type: 'domain', value: 'secure-gov-login[.]com', context: 'Active phishing — Gov Portal spoofing. Registered 2026-03-12. IOC confirmed.', risk: 'critical' },
  { type: 'account', value: '@TruthWave_News', context: 'Bot score: 0.97. Part of Cluster Alpha-9. 14,291 followers. Created 2026-02-28.', risk: 'critical' },
  { type: 'narrative', value: 'N-743', context: 'Momentum 94/100. Viral threshold exceeded. Est. 4,821 unique amplifiers.', risk: 'critical' },
];

const typeIcon: Record<SearchResult['type'], string> = {
  narrative: '📖', domain: '🌐', account: '👤', hash: '#', ip: '🖥'
};

export class InvestigationSearchPanel extends Panel {
  private resultsEl: HTMLElement | null = null;
  private inputEl: HTMLInputElement | null = null;

  constructor() {
    super({ id: 'investigation-search', title: 'Investigation Search Interface', showCount: false });
    this.render();
  }

  protected render(): void {
    if (!this.content) return;

    const recentPills = RECENT_SEARCHES.map(s =>
      h('button', { className: 'is-recent-pill', 'data-query': s }, s)
    );

    const prebuiltResults = QUICK_RESULTS.map(r =>
      h('div', { className: `is-result is-risk-${r.risk}` },
        h('span', { className: 'is-result-icon' }, typeIcon[r.type]),
        h('div', { className: 'is-result-main' },
          h('div', { className: 'is-result-val' }, r.value),
          h('div', { className: 'is-result-ctx' }, r.context),
        ),
        h('span', { className: `is-risk-badge is-risk-${r.risk}` }, r.risk.toUpperCase())
      )
    );

    this.resultsEl = h('div', { className: 'is-results-list' }, ...prebuiltResults);

    this.inputEl = h('input', {
      type: 'text',
      placeholder: 'Enter keyword, IP, domain, hash, or account…',
      className: 'is-input',
    }) as HTMLInputElement;

    const execBtn = h('button', { className: 'is-exec-btn' }, 'EXECUTE TRACE');

    const root = h('div', { className: 'is-wrap' },
      h('div', { className: 'is-search-row' },
        this.inputEl,
        execBtn,
      ),
      h('div', { className: 'is-metrics-row' },
        h('span', { className: 'is-metric' }, '🔍 Indexed: 1.4B nodes'),
        h('span', { className: 'is-metric' }, '⚡ Latency: 11ms'),
        h('span', { className: 'is-metric' }, '🔗 Graph: Neo4j + NetworkX'),
      ),
      h('div', { className: 'is-recents' },
        h('span', { className: 'is-recents-lbl' }, 'RECENT:'),
        ...recentPills
      ),
      h('div', { className: 'is-results-header' }, 'LAST QUERY RESULTS — [FLAGGED ENTITIES]'),
      this.resultsEl,
    );

    root.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.classList.contains('is-recent-pill') && this.inputEl) {
        this.inputEl.value = target.dataset.query || '';
      } else if (target === execBtn || target.classList.contains('is-exec-btn')) {
        this.runSearch();
      }
    });

    this.inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.runSearch();
    });

    replaceChildren(this.content, root);
  }

  private runSearch(): void {
    if (!this.inputEl || !this.resultsEl) return;
    const query = this.inputEl.value.trim();
    if (!query) return;

    const fakeResult: SearchResult = {
      type: query.startsWith('@') ? 'account' : query.includes('.') ? 'domain' : 'narrative',
      value: query,
      context: `[LIVE INVESTIGATION] 3 correlated entities found. Cross-referencing threat feeds… Risk score: ELEVATED.`,
      risk: 'high',
    };

    const resultEl = h('div', { className: `is-result is-risk-${fakeResult.risk} is-result-new` },
      h('span', { className: 'is-result-icon' }, typeIcon[fakeResult.type]),
      h('div', { className: 'is-result-main' },
        h('div', { className: 'is-result-val' }, fakeResult.value),
        h('div', { className: 'is-result-ctx' }, fakeResult.context),
      ),
      h('span', { className: `is-risk-badge is-risk-${fakeResult.risk}` }, fakeResult.risk.toUpperCase())
    );

    this.resultsEl.prepend(resultEl);
    setTimeout(() => resultEl.classList.remove('is-result-new'), 1000);
  }
}
