import type { AppContext, AppModule } from '@/app/app-context';
import { clearAllPendingCalls } from '@/app/pending-panel-data';
import type { TheaterPostureSummary } from '@/services/military-surge';
import {
  NarrativeDetectionPanel,
  BotNetworkPanel,
  CyberSignalPanel,
  PredictiveIntelPanel,
  RealTimeAlertsPanel,
  InvestigationSearchPanel,
  GlobalOperationsMap,
  RadialMenu,
  ServiceStatusPanel,
  StrategicPosturePanel,
} from '@/components';
import { MapContainer } from '@/components/MapContainer';
import { escapeHtml } from '@/utils/sanitize';
import { FEEDS, INTEL_SOURCES } from '@/config';
import { t } from '@/services/i18n';
import { trackCriticalBannerAction } from '@/services/analytics';


export interface PanelLayoutCallbacks {
  openCountryStory: (code: string, name: string) => void;
  openCountryBrief: (code: string) => void;
  loadAllData: () => Promise<void>;
  updateMonitorResults: () => void;
  loadSecurityAdvisories?: () => Promise<void>;
}

export class PanelLayoutManager implements AppModule {
  private ctx: AppContext;
  private criticalBannerEl: HTMLElement | null = null;
  private opsMapInst: GlobalOperationsMap | null = null;
  private radialMenuInst: RadialMenu | null = null;

  constructor(ctx: AppContext, _callbacks: PanelLayoutCallbacks) {
    this.ctx = ctx;
  }

  init(): void {
    this.renderLayout();
  }

  destroy(): void {
    clearAllPendingCalls();
    if (this.criticalBannerEl) {
      this.criticalBannerEl.remove();
      this.criticalBannerEl = null;
    }
    if (this.opsMapInst) {
      this.opsMapInst.destroy();
      this.opsMapInst = null;
    }
    if (this.radialMenuInst) {
      this.radialMenuInst.destroy();
      this.radialMenuInst = null;
    }
  }

  renderLayout(): void {
    this.ctx.container.innerHTML = `
      ${this.ctx.isDesktopApp ? '<div class="tauri-titlebar" data-tauri-drag-region></div>' : ''}
      <div class="igt-shell">
        <header class="igt-header">
          <div class="igt-logo">
            <h1 class="igt-title">INFORMATION INTELLIGENCE TERMINAL</h1>
            <span class="igt-ver">v${__APP_VERSION__}</span>
          </div>
          <div class="igt-hdr-center" id="timeRangeBar"></div>
          <div class="igt-hdr-right">
            <div class="igt-live">
              <span class="igt-live-dot"></span>
              SECURE CONNECTION
            </div>
            <button id="fullscreenBtn" class="igt-flscn-btn">[ FLSCN ]</button>
          </div>
        </header>

        <div class="igt-grid" id="igt-grid">
          <!-- Row 1 -->
          <div class="igt-cell" id="gc-narrative-detection"></div>
          <div class="igt-cell" id="gc-bot-network"></div>
          <!-- Map: col 3-4 / row 1-2 -->
          <div class="igt-cell igt-map-cell" id="gc-map">
            <div id="mapContainer" style="position:absolute;inset:0;z-index:1;"></div>
            <div class="map-overlays" id="mapOverlays" style="position:absolute;inset:0;z-index:2;pointer-events:none;"></div>
            <div id="global-ops" style="position:absolute;inset:0;z-index:3;pointer-events:none;"></div>
          </div>

          <!-- Row 2 -->
          <div class="igt-cell" id="gc-cyber-signal"></div>
          <div class="igt-cell" id="gc-predictive-intel"></div>
          <!-- map continues -->

          <!-- Row 3 -->
          <div class="igt-cell" id="gc-realtime-alerts"></div>
          <div class="igt-cell" id="gc-investigation-search"></div>
          <div class="igt-cell" id="gc-strategic-posture"></div>
          <div class="igt-cell" id="gc-service-status"></div>
        </div>
      </div>
    `;

    // Mount map
    this.ctx.map = new MapContainer(document.getElementById('mapContainer')!, {
      layers: this.ctx.mapLayers,
      timeRange: this.ctx.currentTimeRange,
      zoom: this.ctx.isMobile ? 1.5 : 2,
      pan: { x: 0, y: 0 },
      view: 'global',
    }, false);

    // Global ops overlay
    const opsEl = document.getElementById('global-ops');
    if (opsEl) {
      this.opsMapInst = new GlobalOperationsMap(opsEl);
    }

    // Radial menu on map cell
    const mapCell = document.getElementById('gc-map');
    if (mapCell) {
      this.radialMenuInst = new RadialMenu(mapCell);
    }

    this.createPanels();

    const fsBtn = document.getElementById('fullscreenBtn');
    if (fsBtn) {
      fsBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen().catch(() => {});
        }
      });
    }
  }

  renderCriticalBanner(postures: TheaterPostureSummary[]): void {
    if (this.ctx.isMobile) {
      if (this.criticalBannerEl) {
        this.criticalBannerEl.remove();
        this.criticalBannerEl = null;
      }
      document.body.classList.remove('has-critical-banner');
      return;
    }

    const dismissedAt = sessionStorage.getItem('banner-dismissed');
    if (dismissedAt && Date.now() - parseInt(dismissedAt, 10) < 30 * 60 * 1000) {
      return;
    }

    const critical = postures.filter(
      (p) => p.postureLevel === 'critical' || (p.postureLevel === 'elevated' && p.strikeCapable)
    );

    if (critical.length === 0) {
      if (this.criticalBannerEl) {
        this.criticalBannerEl.remove();
        this.criticalBannerEl = null;
        document.body.classList.remove('has-critical-banner');
      }
      return;
    }

    const top = critical[0]!;
    const isCritical = top.postureLevel === 'critical';

    if (!this.criticalBannerEl) {
      this.criticalBannerEl = document.createElement('div');
      this.criticalBannerEl.className = 'critical-posture-banner';
      const header = document.querySelector('.cyber-nav-header');
      if (header) header.insertAdjacentElement('afterend', this.criticalBannerEl);
    }

    document.body.classList.add('has-critical-banner');
    this.criticalBannerEl.className = `critical-posture-banner ${isCritical ? 'severity-critical' : 'severity-elevated'}`;
    this.criticalBannerEl.innerHTML = `
      <div class="banner-content">
        <span class="banner-icon">${isCritical ? '🚨' : '⚠️'}</span>
        <span class="banner-headline">${escapeHtml(top.headline)}</span>
        <span class="banner-stats">${top.totalAircraft} aircraft • ${escapeHtml(top.summary)}</span>
        ${top.strikeCapable ? '<span class="banner-strike">STRIKE CAPABLE</span>' : ''}
      </div>
      <button class="banner-view" data-lat="${top.centerLat}" data-lon="${top.centerLon}">View Region</button>
      <button class="banner-dismiss">×</button>
    `;

    this.criticalBannerEl.querySelector('.banner-view')?.addEventListener('click', () => {
      console.log('[Banner] View Region clicked:', top.theaterId, 'lat:', top.centerLat, 'lon:', top.centerLon);
      trackCriticalBannerAction('view', top.theaterId);
      if (typeof top.centerLat === 'number' && typeof top.centerLon === 'number') {
        this.ctx.map?.setCenter(top.centerLat, top.centerLon, 4);
      } else {
        console.error('[Banner] Missing coordinates for', top.theaterId);
      }
    });

    this.criticalBannerEl.querySelector('.banner-dismiss')?.addEventListener('click', () => {
      trackCriticalBannerAction('dismiss', top.theaterId);
      this.criticalBannerEl?.classList.add('dismissed');
      document.body.classList.remove('has-critical-banner');
      sessionStorage.setItem('banner-dismissed', Date.now().toString());
    });
  }

  applyPanelSettings(): void {
    Object.entries(this.ctx.panelSettings).forEach(([key, config]) => {
      const panel = this.ctx.panels[key];
      panel?.toggle(config.enabled);
    });
  }

  private mountPanelToCell(
    key: string,
    cellId: string,
    panelFactory: () => any
  ): void {
    const cell = document.getElementById(cellId);
    if (!cell) return;

    const panelInstance = panelFactory();
    this.ctx.panels[key] = panelInstance;

    const el = panelInstance.getElement
      ? panelInstance.getElement()
      : panelInstance.element;
    if (el) cell.appendChild(el);
  }

  private createPanels(): void {
    this.mountPanelToCell('narrative-detection', 'gc-narrative-detection', () => new NarrativeDetectionPanel());
    this.mountPanelToCell('bot-network',         'gc-bot-network',         () => new BotNetworkPanel());
    this.mountPanelToCell('cyber-signal',        'gc-cyber-signal',        () => new CyberSignalPanel());
    this.mountPanelToCell('predictive-intel',    'gc-predictive-intel',    () => new PredictiveIntelPanel());
    this.mountPanelToCell('realtime-alerts',     'gc-realtime-alerts',     () => new RealTimeAlertsPanel());
    this.mountPanelToCell('investigation-search','gc-investigation-search', () => new InvestigationSearchPanel());
    this.mountPanelToCell('strategic-posture',   'gc-strategic-posture',   () => new StrategicPosturePanel());
    this.mountPanelToCell('service-status',      'gc-service-status',      () => new ServiceStatusPanel());
  }

  getLocalizedPanelName(panelKey: string, fallback: string): string {
    if (panelKey === 'runtime-config') {
      return t('modals.runtimeConfig.title');
    }
    const key = panelKey.replace(/-([a-z])/g, (_match, group: string) => group.toUpperCase());
    const lookup = `panels.${key}`;
    const localized = t(lookup);
    return localized === lookup ? fallback : localized;
  }

  getAllSourceNames(): string[] {
    const sources = new Set<string>();
    Object.values(FEEDS).forEach(feeds => {
      if (feeds) feeds.forEach(f => sources.add(f.name));
    });
    INTEL_SOURCES.forEach(f => sources.add(f.name));
    return Array.from(sources).sort((a, b) => a.localeCompare(b));
  }
}
