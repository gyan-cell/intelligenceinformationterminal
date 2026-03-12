import { Panel } from './Panel';
import { h, replaceChildren } from '@/utils/dom-utils';

interface NarrativeFeed {
  id: string;
  score: number;
  label: string;
  platform: string;
  sources: number;
  velocity: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  trend: 'rising' | 'spike' | 'stable' | 'decaying';
  origin: string;
  age: string;
}

const NARRATIVE_FEEDS: NarrativeFeed[] = [
  { id: 'N-743', score: 0.97, label: '"Election Systems Compromised" Disinfo Wave', platform: 'X, Telegram, Reddit', sources: 4821, velocity: '+812%/hr', severity: 'critical', trend: 'spike', origin: 'State-aligned network', age: '2m ago' },
  { id: 'N-739', score: 0.91, label: 'Central Bank "Collapse" Narrative', platform: 'X, YouTube, TikTok', sources: 3140, velocity: '+340%/hr', severity: 'critical', trend: 'rising', origin: 'Inauthentic amplification', age: '14m ago' },
  { id: 'N-731', score: 0.78, label: 'Synthetic "Hospital Hack" Panic', platform: 'Telegram, WhatsApp', sources: 1640, velocity: '+122%/hr', severity: 'high', trend: 'rising', origin: 'Bot cluster Beta-7', age: '38m ago' },
  { id: 'N-718', score: 0.63, label: '"Water Supply Poisoned" Fabrication', platform: 'Facebook, Forums', sources: 820, velocity: '+55%/hr', severity: 'high', trend: 'stable', origin: 'Unknown', age: '1h 12m ago' },
  { id: 'N-705', score: 0.41, label: 'Military Defection Rumours', platform: 'Telegram Channels', sources: 320, velocity: '-18%/hr', severity: 'medium', trend: 'decaying', origin: 'Single-origin account cluster', age: '3h ago' },
  { id: 'N-698', score: 0.34, label: 'COVID Vaccine Reactivation Claim', platform: 'X, Health Forums', sources: 210, velocity: '+12%/hr', severity: 'low', trend: 'stable', origin: 'Recirculated historical disinfo', age: '4h ago' },
];

const INTEL_BULLETINS = [
  { time: '12:41', tag: 'ALERT', msg: 'Cluster Alpha-9 activated 3,000 inauthentic accounts targeting N-743' },
  { time: '12:28', tag: 'NEW', msg: 'N-739 detected cross-migration from Telegram → X within 6 minutes of seeding' },
  { time: '12:11', tag: 'UPDATE', msg: 'N-731 narrative momentum score crossed viral threshold (0.75)' },
  { time: '11:55', tag: 'DECONF', msg: 'N-705 Military Defection narrative confirmed fabricated — origin traced to single Tor exit node' },
];

export class NarrativeDetectionPanel extends Panel {
  private tickerInterval: ReturnType<typeof setInterval> | null = null;
  private tickerIdx = 0;

  constructor() {
    super({ id: 'narrative-detection', title: 'MODULE 01 · Narrative Detection Engine', showCount: false });
    this.render();
    this.startTicker();
  }

  private startTicker(): void {
    this.tickerInterval = setInterval(() => {
      this.tickerIdx = (this.tickerIdx + 1) % INTEL_BULLETINS.length;
      const tickerEl = this.element.querySelector('.bulletin-ticker-text');
      const b = INTEL_BULLETINS[this.tickerIdx]!;
      if (tickerEl) tickerEl.textContent = `[${b.time}] ${b.tag}: ${b.msg}`;
    }, 4500);
  }

  override destroy(): void {
    if (this.tickerInterval) {
      clearInterval(this.tickerInterval);
      this.tickerInterval = null;
    }
    super.destroy?.();
  }

  protected render(): void {
    if (!this.content) return;

    const firstB = INTEL_BULLETINS[0]!;

    const items = NARRATIVE_FEEDS.map(n => {
      const severityClass = `nt-sev-${n.severity}`;
      const trendIcon = n.trend === 'spike' ? '▲▲' : n.trend === 'rising' ? '▲' : n.trend === 'decaying' ? '▼' : '▬';
      const velClass = n.trend === 'decaying' ? 'nt-vel-down' : 'nt-vel-up';
      return h('div', { className: `nt-row ${severityClass}` },
        h('div', { className: 'nt-score-box' }, n.score.toFixed(2)),
        h('div', { className: 'nt-main' },
          h('div', { className: 'nt-label' }, `[${n.id}] ${n.label}`),
          h('div', { className: 'nt-meta' }, `${n.platform} · ${n.sources.toLocaleString()} sources · ${n.origin} · ${n.age}`)
        ),
        h('div', { className: `nt-vel ${velClass}` }, `${trendIcon} ${n.velocity}`)
      );
    });

    const bulletinRows = INTEL_BULLETINS.map(b =>
      h('div', { className: 'nt-bulletin-row' },
        h('span', { className: 'nt-b-time' }, b.time),
        h('span', { className: `nt-b-tag nt-btag-${b.tag.toLowerCase()}` }, b.tag),
        h('span', { className: 'nt-b-msg' }, b.msg)
      )
    );

    replaceChildren(this.content,
      h('div', { className: 'nt-wrap' },
        h('div', { className: 'nt-stats-bar' },
          h('div', { className: 'nt-stat' }, h('span', { className: 'nt-stat-val alert' }, '6'), h('span', { className: 'nt-stat-lbl' }, 'Active Narratives')),
          h('div', { className: 'nt-stat' }, h('span', { className: 'nt-stat-val critical' }, '2'), h('span', { className: 'nt-stat-lbl' }, 'Critical')),
          h('div', { className: 'nt-stat' }, h('span', { className: 'nt-stat-val warn' }, '4,821'), h('span', { className: 'nt-stat-lbl' }, 'Top Sources')),
          h('div', { className: 'nt-stat' }, h('span', { className: 'nt-stat-val ok' }, '+812%'), h('span', { className: 'nt-stat-lbl' }, 'Peak Velocity')),
        ),
        h('div', { className: 'nt-bulletin-ticker' },
          h('span', { className: 'nt-ticker-pill' }, 'INTEL'),
          h('span', { className: 'bulletin-ticker-text' }, `[${firstB.time}] ${firstB.tag}: ${firstB.msg}`)
        ),
        h('div', { className: 'nt-section-hdr' }, 'ACTIVE SURVEILLANCE · RANKED BY MOMENTUM SCORE'),
        h('div', { className: 'nt-list' }, ...items),
        h('div', { className: 'nt-section-hdr' }, 'INTEL BULLETINS'),
        h('div', { className: 'nt-bulletins' }, ...bulletinRows)
      )
    );
  }
}
