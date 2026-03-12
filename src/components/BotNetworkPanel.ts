import { Panel } from './Panel';
import { h, replaceChildren } from '@/utils/dom-utils';

interface BotCluster {
  id: string;
  nodes: number;
  density: number;
  target: string;
  platform: string;
  status: 'ACTIVE' | 'DORMANT' | 'EXPANDING';
  origin: string;
  botScore: number;
  firstSeen: string;
}

const BOT_CLUSTERS: BotCluster[] = [
  { id: 'Alpha-9', nodes: 45892, density: 0.89, target: 'Regional Elections / Polling Disinfo', platform: 'X, Reddit', status: 'ACTIVE', origin: 'Unknown — VPN rotated (RU/CN exit nodes)', botScore: 0.96, firstSeen: '2026-03-08' },
  { id: 'Beta-4', nodes: 18240, density: 0.74, target: 'Public Health Narratives', platform: 'Telegram', status: 'EXPANDING', origin: 'Suspected state-linked', botScore: 0.88, firstSeen: '2026-03-10' },
  { id: 'Gamma-2', nodes: 8910, density: 0.61, target: 'Financial Sector Panic', platform: 'X, TikTok', status: 'ACTIVE', origin: 'Commercial amplification', botScore: 0.77, firstSeen: '2026-03-11' },
  { id: 'Delta-7', nodes: 3400, density: 0.45, target: 'Energy Infrastructure FUD', platform: 'Reddit, Forums', status: 'DORMANT', origin: 'Linked to Gamma-2', botScore: 0.64, firstSeen: '2026-03-01' },
];

const GRAPH_METRICS = [
  { label: 'Total Tracked Nodes', value: '76,442', cls: 'bn-val-alert' },
  { label: 'Active Clusters', value: '12', cls: 'bn-val-alert' },
  { label: 'Avg Bot Score', value: '0.81', cls: 'bn-val-warn' },
  { label: 'New Accounts (24h)', value: '+8,201', cls: 'bn-val-critical' },
];

export class BotNetworkPanel extends Panel {
  constructor() {
    super({ id: 'bot-network', title: 'MODULE 02 · Coordination & Bot Network Detection', showCount: false });
    this.render();
  }

  protected render(): void {
    if (!this.content) return;

    const metricEls = GRAPH_METRICS.map(m =>
      h('div', { className: 'bn-metric' },
        h('div', { className: `bn-metric-val ${m.cls}` }, m.value),
        h('div', { className: 'bn-metric-lbl' }, m.label)
      )
    );

    const clusterRows = BOT_CLUSTERS.map(c => {
      const statusCls = c.status === 'ACTIVE' ? 'bn-status-active' : c.status === 'EXPANDING' ? 'bn-status-expanding' : 'bn-status-dormant';
      return h('div', { className: 'bn-cluster-row' },
        h('div', { className: 'bn-cluster-id' }, c.id),
        h('div', { className: 'bn-cluster-info' },
          h('div', { className: 'bn-cluster-target' }, c.target),
          h('div', { className: 'bn-cluster-meta' }, `${c.nodes.toLocaleString()} nodes · density ${c.density} · ${c.platform} · origin: ${c.origin}`),
          h('div', { className: 'bn-cluster-footer' }, `Bot score: ${c.botScore} · First seen: ${c.firstSeen}`)
        ),
        h('div', { className: `bn-cluster-status ${statusCls}` }, c.status)
      );
    });

    const graphViz = h('div', { className: 'bn-graph-viz' },
      h('div', { className: 'bn-graph-node bn-n1' }, '●'),
      h('div', { className: 'bn-graph-node bn-n2' }, '●'),
      h('div', { className: 'bn-graph-node bn-n3' }, '●'),
      h('div', { className: 'bn-graph-node bn-n4' }, '●'),
      h('div', { className: 'bn-graph-node bn-n5' }, '●'),
      h('div', { className: 'bn-graph-center' }, 'α-9'),
      h('div', { className: 'bn-graph-label' }, 'CLUSTER ALPHA-9 · 45,892 NODES · GRAPH INTELLIGENCE LAYER')
    );

    replaceChildren(this.content,
      h('div', { className: 'bn-wrap' },
        h('div', { className: 'bn-metrics-bar' }, ...metricEls),
        graphViz,
        h('div', { className: 'bn-section-hdr' }, 'TRACKED CLUSTERS · SORTED BY THREAT LEVEL'),
        h('div', { className: 'bn-cluster-list' }, ...clusterRows)
      )
    );
  }
}
