import { Panel } from './Panel';
import { h, replaceChildren } from '@/utils/dom-utils';

interface IoC {
  type: 'phishing' | 'c2' | 'malware' | 'leak' | 'ransomware' | 'fraud';
  indicator: string;
  target: string;
  discovered: string;
  feed: string;
  severity: 'critical' | 'high' | 'medium';
  count?: string;
}

const IOCS: IoC[] = [
  { type: 'phishing', indicator: 'secure-gov-login[.]com', target: 'National Revenue Portal (HMRC-style)', discovered: '3m ago', feed: 'PhishTank + URLhaus', severity: 'critical' },
  { type: 'phishing', indicator: 'nationalbanklogin[.]net', target: 'Financial Sector — UK/AU Banking', discovered: '11m ago', feed: 'URLhaus', severity: 'critical' },
  { type: 'c2', indicator: '185.220.101.47:4444', target: 'C2 Node — Emotet variant', discovered: '29m ago', feed: 'VirusTotal', severity: 'critical' },
  { type: 'ransomware', indicator: 'LockBit 3.0 Campaign #447', target: 'Healthcare — EU Hospitals', discovered: '44m ago', feed: 'AlienVault OTX', severity: 'high' },
  { type: 'leak', indicator: 'credential_dump_march26.gz', target: '2.4M gov-employee records', discovered: '1h 02m ago', feed: 'Dark Web Forum (Tor)', severity: 'critical', count: '2.4M' },
  { type: 'malware', indicator: 'SHA256: e3b0c44298fc…', target: 'Infostealer dropper via Telegram', discovered: '1h 38m ago', feed: 'MalwareBazaar', severity: 'high' },
  { type: 'fraud', indicator: '14 domains — ELECT2026-*.com', target: 'Fake electoral donation portals', discovered: '2h 15m ago', feed: 'Internal + WHOIS Delta', severity: 'high' },
];

const CYBERCRIME_STATS = [
  { val: '14', lbl: 'Phishing Domains (24h)', cls: 'cs-val-critical' },
  { val: '3', lbl: 'Active C2 Nodes', cls: 'cs-val-critical' },
  { val: '2.4M', lbl: 'Leaked Records (24h)', cls: 'cs-val-alert' },
  { val: '97', lbl: 'New IoCs Ingested', cls: 'cs-val-ok' },
];

const typeIcon: Record<IoC['type'], string> = {
  phishing: '🎣',
  c2: '🖥',
  malware: '🦠',
  leak: '💧',
  ransomware: '🔐',
  fraud: '🎭',
};

export class CyberSignalPanel extends Panel {
  constructor() {
    super({ id: 'cyber-signal', title: 'MODULE 03 · Cybercrime Signal Monitoring', showCount: false });
    this.render();
  }

  protected render(): void {
    if (!this.content) return;

    const statEls = CYBERCRIME_STATS.map(s =>
      h('div', { className: 'cs-stat' },
        h('div', { className: `cs-stat-val ${s.cls}` }, s.val),
        h('div', { className: 'cs-stat-lbl' }, s.lbl)
      )
    );

    const iocRows = IOCS.map(ioc =>
      h('div', { className: `cs-ioc cs-sev-${ioc.severity}` },
        h('div', { className: 'cs-ioc-icon' }, typeIcon[ioc.type]),
        h('div', { className: 'cs-ioc-main' },
          h('div', { className: 'cs-ioc-ind' }, ioc.indicator),
          h('div', { className: 'cs-ioc-tgt' }, `Target: ${ioc.target}`),
          h('div', { className: 'cs-ioc-meta' }, `Source: ${ioc.feed} · ${ioc.discovered}`)
        ),
        h('div', { className: 'cs-ioc-type' }, ioc.type.toUpperCase())
      )
    );

    replaceChildren(this.content,
      h('div', { className: 'cs-wrap' },
        h('div', { className: 'cs-stats-bar' }, ...statEls),
        h('div', { className: 'cs-threat-feeds-label' }, 'ACTIVE THREAT INTELLIGENCE FEEDS'),
        h('div', { className: 'cs-feeds-row' },
          h('span', { className: 'cs-feed-pill cs-feed-live' }, '● PhishTank'),
          h('span', { className: 'cs-feed-pill cs-feed-live' }, '● URLhaus'),
          h('span', { className: 'cs-feed-pill cs-feed-live' }, '● VirusTotal'),
          h('span', { className: 'cs-feed-pill cs-feed-live' }, '● MalwareBazaar'),
          h('span', { className: 'cs-feed-pill cs-feed-live' }, '● AlienVault OTX'),
          h('span', { className: 'cs-feed-pill cs-feed-live' }, '● WHOIS Delta'),
        ),
        h('div', { className: 'cs-section-hdr' }, 'LIVE INDICATORS OF COMPROMISE (IoCs)'),
        h('div', { className: 'cs-ioc-list' }, ...iocRows)
      )
    );
  }
}
