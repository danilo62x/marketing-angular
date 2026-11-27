import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { usePageTitle } from '../../core/page-title';
import { AuthService } from '../../core/services/auth.service';
import { MktService } from '../../core/services/mkt.service';
import { SENDS_SERIES, LIST_GROWTH, getList } from '../../data/mock';
import { computeMetrics, campaignPerformance, recentCampaigns } from '../../data/query';
import { formatNumber, formatPercent, formatCompact, formatDate } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { KpiCardComponent } from '../../components/mkt/kpi-card.component';
import { StatusPillComponent } from '../../components/mkt/status-pill.component';
import { ApexChartComponent } from '../../components/ui/apex-chart.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, PageHeaderComponent, KpiCardComponent, StatusPillComponent, ApexChartComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('dashboard.title')" [subtitle]="t('dashboard.welcome', { name: auth.user()?.name ?? '' })" />

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <app-kpi-card [title]="t('dashboard.kpis.subscribers')" [value]="formatNumber(m().subscribers, lang())" icon="users" accent="brand" trend="up" trendValue="6,5%" />
        <app-kpi-card [title]="t('dashboard.kpis.openRate')" [value]="formatPercent(m().avgOpenRate, lang())" icon="mail-open" accent="success" trend="up" trendValue="2,1%" />
        <app-kpi-card [title]="t('dashboard.kpis.clickRate')" [value]="formatPercent(m().avgClickRate, lang())" icon="mouse-pointer-click" accent="info" trend="up" trendValue="0,8%" />
        <app-kpi-card [title]="t('dashboard.kpis.campaignsSent')" [value]="m().campaignsSent" icon="send" accent="warning" [hint]="t('dashboard.kpis.thisPeriod')" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.sendsTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart
              type="area"
              [height]="300"
              [series]="[
                { name: t('dashboard.series.sends'), data: sends.sends },
                { name: t('dashboard.series.opens'), data: sends.opens },
                { name: t('dashboard.series.clicks'), data: sends.clicks }
              ]"
              [options]="sendsOptions()"
            />
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.growthTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart
              type="bar"
              [height]="300"
              [series]="[
                { name: t('dashboard.series.added'), data: growth.added },
                { name: t('dashboard.series.removed'), data: growth.removed }
              ]"
              [options]="growthOptions"
            />
          </div>
        </div>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.recentCampaigns') }}</h3>
            <a routerLink="/app/campanhas" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
          </div>
          <div class="mt-4 overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-themed text-muted">
                  <th class="pb-2 pr-4 font-medium">{{ t('campaigns.columns.name') }}</th>
                  <th class="pb-2 pr-4 font-medium">{{ t('campaigns.columns.status') }}</th>
                  <th class="pb-2 pr-4 font-medium">{{ t('campaigns.columns.list') }}</th>
                  <th class="pb-2 text-right font-medium">{{ t('campaigns.columns.openRate') }}</th>
                </tr>
              </thead>
              <tbody>
                @for (c of recent(); track c.id) {
                  <tr class="border-b border-themed last:border-0">
                    <td class="py-3 pr-4 font-medium text-heading">{{ c.name }}</td>
                    <td class="py-3 pr-4"><app-status-pill [status]="c.status" /></td>
                    <td class="py-3 pr-4 text-muted">{{ listName(c.listId) }}</td>
                    <td class="py-3 text-right font-semibold text-heading">
                      {{ c.status === 'enviada' ? formatPercent((c.opened / c.sent) * 100, lang()) : '—' }}
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.performanceTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart
              type="bar"
              [height]="280"
              [series]="[
                { name: t('campaigns.columns.openRate'), data: perfOpen() },
                { name: t('campaigns.columns.clickRate'), data: perfClick() }
              ]"
              [options]="perfOptions()"
            />
          </div>
        </div>
      </div>

      <p class="mt-5 text-center text-xs text-muted">{{ formatDate(now, lang()) }}</p>
    </ng-container>
  `,
})
export class DashboardPageComponent {
  auth = inject(AuthService);
  private mkt = inject(MktService);
  private transloco = inject(TranslocoService);

  readonly lang = signal(this.transloco.getActiveLang());
  readonly sends = SENDS_SERIES;
  readonly growth = LIST_GROWTH;
  readonly now = new Date().toISOString();

  protected formatNumber = formatNumber;
  protected formatPercent = formatPercent;
  protected formatDate = formatDate;
  protected listName = (id: number) => getList(id)?.name ?? '—';

  readonly m = computed(() => computeMetrics(this.mkt.campaigns(), this.mkt.contacts()));
  readonly perf = computed(() => campaignPerformance(this.mkt.campaigns()));
  readonly perfOpen = computed(() => this.perf().map((p) => p.openRate));
  readonly perfClick = computed(() => this.perf().map((p) => p.clickRate));
  readonly recent = computed(() => recentCampaigns(this.mkt.campaigns()));

  readonly sendsOptions = computed<ApexOptions>(() => ({
    chart: { stacked: false },
    xaxis: { categories: SENDS_SERIES.categories },
    yaxis: { labels: { formatter: (v) => formatCompact(v, this.lang()) } },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    legend: { show: true, position: 'top' },
    colors: ['#465fff', '#12b76a', '#f79009'],
  }));

  readonly perfOptions = computed<ApexOptions>(() => ({
    chart: { type: 'bar' },
    plotOptions: { bar: { columnWidth: '50%', borderRadius: 4 } },
    xaxis: { categories: this.perf().map((p) => p.name), labels: { rotate: -25, style: { fontSize: '10px' } } },
    yaxis: { labels: { formatter: (v) => `${Math.round(v)}%` } },
    legend: { show: true, position: 'top' },
    colors: ['#465fff', '#0ba5ec'],
  }));

  readonly growthOptions: ApexOptions = {
    chart: { type: 'bar', stacked: true },
    plotOptions: { bar: { columnWidth: '45%', borderRadius: 3 } },
    xaxis: { categories: LIST_GROWTH.categories },
    legend: { show: true, position: 'top' },
    colors: ['#12b76a', '#f04438'],
  };

  constructor() {
    usePageTitle('dashboard.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }
}
