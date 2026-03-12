import { Panel } from './Panel';
import { h, replaceChildren } from '@/utils/dom-utils';

interface Alert {
  id: string;
  time: string;
  severity: 'critical' | 'high' | 'warning' | 'info';
  title: string;
  body: string;
  source: string;
  category: 'narrative' | 'botnet' | 'cyber' | 'social' | 'domain';
}

const ALERTS: Alert[] = [
  { id: 'ART-0941', time: '13:29:41', severity: 'critical', title: 'VIRAL THRESHOLD BREACHED · N-743', body: 'Narrative #743 accelerated +400% in 15 minutes. Automation confirmed. Cross-platform spread imminent.', source: 'Narrative Engine · Auto-Escalated', category: 'narrative' },
  { id: 'ART-0932', time: '13:21:09', severity: 'critical', title: 'CLUSTER ALPHA-9 BURST · 3,000 NEW ACCOUNTS', body: 'Cluster Alpha-9 activated 3,000 inauthentic accounts simultaneously. Bot sweep in progress. Targeting: Elections.', source: 'Bot Detection Layer', category: 'botnet' },
  { id: 'ART-0919', time: '13:11:22', severity: 'critical', title: 'NEW PHISHING INFRASTRUCTURE · 14 DOMAINS', body: '14 domains registered matching Government Portal signatures. Pattern: ELECT2026-*.com. Phishing infrastructure active.', source: 'WHOIS Delta Feed + URLhaus', category: 'domain' },
  { id: 'ART-0901', time: '12:55:47', severity: 'high', title: 'DATA LEAK · 2.4M GOVT CREDENTIALS', body: 'Credential dump (2.4M records) detected on dark web forum. Classified as government employee data. Verification in progress.', source: 'Dark Web Monitor (Tor)', category: 'cyber' },
  { id: 'ART-0845', time: '12:39:11', severity: 'high', title: 'COORDINATED HASHTAG INJECTION · #BankRun2026', body: 'Hashtag #BankRun2026 injected across 1,800 accounts within 4 minutes window. Linked to N-739 campaign.', source: 'Social Velocity Tracker', category: 'social' },
  { id: 'ART-0811', time: '12:09:33', severity: 'warning', title: 'C2 NODE SPIKE · 185.220.101.47', body: 'Outbound beacon activity from known C2 node has increased 220% in last 30 minutes. Ransomware pre-deployment signature.', source: 'VirusTotal + Abuse.ch', category: 'cyber' },
  { id: 'ART-0747', time: '11:41:05', severity: 'info', title: 'N-705 DISINFO NARRATIVE DECONFIRMED', body: 'Military Defection narrative traced to a single Tor exit node. Operator isolated. Narrative velocity decaying.', source: 'Narrative Engine + Graph Analytics', category: 'narrative' },
];

const catIcon: Record<Alert['category'], string> = {
  narrative: '📖',
  botnet: '🤖',
  cyber: '🔒',
  social: '📡',
  domain: '🌐',
};

export class RealTimeAlertsPanel extends Panel {
  private filterActive = 'all';

  constructor() {
    super({ id: 'realtime-alerts', title: 'Real-Time Alert System', showCount: false });
    this.render();
  }

  protected render(): void {
    if (!this.content) return;

    const critCount = ALERTS.filter(a => a.severity === 'critical').length;
    const highCount = ALERTS.filter(a => a.severity === 'high').length;

    const filterBtns = ['all', 'narrative', 'botnet', 'cyber', 'domain', 'social'].map(cat =>
      h('button', {
        className: `ra-filter-btn${this.filterActive === cat ? ' ra-filter-active' : ''}`,
        'data-cat': cat
      }, cat === 'all' ? `ALL (${ALERTS.length})` : cat.toUpperCase())
    );

    const alertRows = ALERTS
      .filter(a => this.filterActive === 'all' || a.category === this.filterActive)
      .map(a => {
        const sevCls = `ra-sev-${a.severity}`;
        return h('div', { className: `ra-alert ${sevCls}`, 'data-id': a.id },
          h('div', { className: 'ra-alert-left' },
            h('span', { className: 'ra-alert-icon' }, catIcon[a.category]),
            h('span', { className: `ra-sev-dot ra-dot-${a.severity}` })
          ),
          h('div', { className: 'ra-alert-body' },
            h('div', { className: 'ra-alert-title' }, a.title),
            h('div', { className: 'ra-alert-msg' }, a.body),
            h('div', { className: 'ra-alert-footer' },
              h('span', { className: 'ra-src' }, a.source),
              h('span', { className: 'ra-time' }, a.time),
              h('span', { className: 'ra-id' }, a.id),
            )
          )
        );
      });

    const root = h('div', { className: 'ra-wrap' },
      h('div', { className: 'ra-summary-bar' },
        h('div', { className: 'ra-sum' },
          h('span', { className: 'ra-sum-val ra-critical' }, String(critCount)),
          h('span', { className: 'ra-sum-lbl' }, 'CRITICAL')
        ),
        h('div', { className: 'ra-sum' },
          h('span', { className: 'ra-sum-val ra-high' }, String(highCount)),
          h('span', { className: 'ra-sum-lbl' }, 'HIGH')
        ),
        h('div', { className: 'ra-sum' },
          h('span', { className: 'ra-sum-val ra-ok' }, String(ALERTS.length)),
          h('span', { className: 'ra-sum-lbl' }, 'TOTAL ALERTS')
        ),
        h('div', { className: 'ra-live-badge' }, '● LIVE'),
      ),
      h('div', { className: 'ra-filters' }, ...filterBtns),
      h('div', { className: 'ra-alert-list' }, ...alertRows)
    );

    root.addEventListener('click', (e) => {
      const target = (e.target as HTMLElement).closest('[data-cat]') as HTMLElement | null;
      if (!target) return;
      this.filterActive = target.dataset.cat || 'all';
      this.render();
    });

    replaceChildren(this.content, root);
  }
}
