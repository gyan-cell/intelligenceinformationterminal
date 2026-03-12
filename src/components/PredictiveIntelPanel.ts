import { Panel } from './Panel';
import { h, replaceChildren } from '@/utils/dom-utils';

interface PredictiveForecast {
  narrative: string;
  momentumScore: number;
  viralProb: number;
  tippingPoint: string;
  riskLevel: 'critical' | 'high' | 'medium';
  drivers: string[];
}

const FORECASTS: PredictiveForecast[] = [
  {
    narrative: 'N-743 — "Election Systems Compromised"',
    momentumScore: 94,
    viralProb: 0.97,
    tippingPoint: '~40 min',
    riskLevel: 'critical',
    drivers: ['State-aligned amplification', 'Bot cluster Alpha-9 burst', 'Cross-platform seeding'],
  },
  {
    narrative: 'N-739 — Central Bank Collapse Narrative',
    momentumScore: 82,
    viralProb: 0.84,
    tippingPoint: '~2.5 hrs',
    riskLevel: 'critical',
    drivers: ['Financial influencer engagement', 'High repost ratio', 'Coordinated hashtag injection'],
  },
  {
    narrative: 'N-731 — Synthetic Hospital Hack Panic',
    momentumScore: 67,
    viralProb: 0.63,
    tippingPoint: '~6 hrs',
    riskLevel: 'high',
    drivers: ['Emotional trigger content', 'Beta-4 cluster propagation'],
  },
];

const RISK_ESCALATIONS = [
  { time: 'T+72h', prob: 92, label: 'Kinetic Escalation in monitored region', factor: 'Coordinated disinfo campaign' },
  { time: 'T+48h', prob: 75, label: 'Market Volatility — Energy Sector', factor: 'Infrastructure threat narratives' },
  { time: 'T+24h', prob: 68, label: 'Public Health Event — Social Panic', factor: 'Synthetic hospital panic (N-731)' },
];

export class PredictiveIntelPanel extends Panel {
  constructor() {
    super({ id: 'predictive-intel', title: 'MODULE 04 · Predictive Intelligence Engine', showCount: false });
    this.render();
  }

  protected render(): void {
    if (!this.content) return;

    const forecastCards = FORECASTS.map(f => {
      const barWidth = `${f.momentumScore}%`;
      const riskCls = `pi-risk-${f.riskLevel}`;

      const driverEls = f.drivers.map(d => h('span', { className: 'pi-driver-pill' }, d));

      return h('div', { className: `pi-forecast-card ${riskCls}` },
        h('div', { className: 'pi-fc-header' },
          h('span', { className: 'pi-fc-narrative' }, f.narrative),
          h('span', { className: `pi-fc-rsk-badge ${riskCls}` }, f.riskLevel.toUpperCase())
        ),
        h('div', { className: 'pi-momentum-row' },
          h('div', { className: 'pi-momentum-label' }, `Momentum Score: ${f.momentumScore}/100`),
          h('div', { className: 'pi-momentum-bar-wrap' },
            h('div', { className: 'pi-momentum-bar', style: `width:${barWidth}` })
          )
        ),
        h('div', { className: 'pi-fc-meta' },
          h('span', { className: 'pi-fc-metaitem' }, `Viral Prob: ${(f.viralProb * 100).toFixed(0)}%`),
          h('span', { className: 'pi-fc-metaitem' }, `Tipping Point: ${f.tippingPoint}`),
        ),
        h('div', { className: 'pi-drivers-row' }, ...driverEls)
      );
    });

    const escalationRows = RISK_ESCALATIONS.map(e =>
      h('div', { className: `pi-esc-row pi-esc-p${Math.floor(e.prob / 10) * 10}` },
        h('div', { className: 'pi-esc-time' }, e.time),
        h('div', { className: 'pi-esc-main' },
          h('div', { className: 'pi-esc-label' }, `${e.prob}% — ${e.label}`),
          h('div', { className: 'pi-esc-factor' }, `Precipitating factor: ${e.factor}`)
        )
      )
    );

    replaceChildren(this.content,
      h('div', { className: 'pi-wrap' },
        h('div', { className: 'pi-section-hdr' }, 'NARRATIVE SPREAD FORECASTS'),
        h('div', { className: 'pi-forecast-list' }, ...forecastCards),
        h('div', { className: 'pi-section-hdr' }, 'RISK ESCALATION FORECAST · NEXT 72 HOURS'),
        h('div', { className: 'pi-esc-list' }, ...escalationRows)
      )
    );
  }
}
