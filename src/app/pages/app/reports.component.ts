import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { usePageTitle } from '../../core/page-title';
import { MktService } from '../../core/services/mkt.service';
import { SENDS_SERIES, getList } from '../../data/mock';
import { openRate, clickRate, conversionRate, computeMetrics, contactsByStatus } from '../../data/query';
import { formatNumber, formatPercent, formatCompact, formatDate } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { KpiCardComponent } from '../../components/mkt/kpi-card.component';
import { ApexChartComponent } from '../../components/ui/apex-chart.component';

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, KpiCardComponent, ApexChartComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header
        [title]="t('reports.title')"
        [subtitle]="t('reports.subtitle')"
        [crumbs]="[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('reports.title') }]"
      />

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <app-kpi-card [title]="t('dashboard.kpis.openRate')" [value]="formatPercent(m().avgOpenRate, lang())" icon="mail-open" accent="success" />
        <app-kpi-card [title]="t('dashboard.kpis.clickRate')" [value]="formatPercent(m().avgClickRate, lang())" icon="mouse-pointer-click" accent="info" />
        <app-kpi-card [title]="t('reports.totalSent')" [value]="formatNumber(totalSent(), lang())" icon="send" accent="brand" />
        <app-kpi-card [title]="t('dashboard.kpis.subscribers')" [value]="formatNumber(m().subscribers, lang())" icon="users" accent="warning" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('reports.trendTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart
              type="line"
              [height]="300"
              [series]="[
                { name: t('dashboard.series.sends'), data: sends.sends },
                { name: t('dashboard.series.opens'), data: sends.opens },
                { name: t('dashboard.series.clicks'), data: sends.clicks }
              ]"
              [options]="trendOptions()"
            />
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('reports.audienceTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="donut" [height]="300" [series]="donutSeries()" [options]="donutOptions()" />
          </div>
        </div>
      </div>

      <div class="surface-card mt-5 overflow-hidden rounded-2xl border">
        <div class="border-b border-themed p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('reports.tableTitle') }}</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b border-themed text-muted">
                <th class="px-5 py-3 font-medium">{{ t('campaigns.columns.name') }}</th>
                <th class="px-5 py-3 font-medium">{{ t('campaigns.columns.list') }}</th>
                <th class="px-5 py-3 text-right font-medium">{{ t('campaigns.detail.sent') }}</th>
                <th class="px-5 py-3 text-right font-medium">{{ t('campaigns.columns.openRate') }}</th>
                <th class="px-5 py-3 text-right font-medium">{{ t('campaigns.columns.clickRate') }}</th>
                <th class="px-5 py-3 text-right font-medium">{{ t('campaigns.detail.conversion') }}</th>
                <th class="px-5 py-3 text-right font-medium">{{ t('reports.date') }}</th>
              </tr>
            </thead>
            <tbody>
              @for (c of sent(); track c.id) {
                <tr class="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5">
                  <td class="px-5 py-3 font-medium text-heading">{{ c.name }}</td>
                  <td class="px-5 py-3 text-muted">{{ listName(c.listId) }}</td>
                  <td class="px-5 py-3 text-right text-body">{{ formatNumber(c.sent, lang()) }}</td>
                  <td class="px-5 py-3 text-right text-body">{{ formatPercent(openRate(c), lang()) }}</td>
                  <td class="px-5 py-3 text-right text-body">{{ formatPercent(clickRate(c), lang()) }}</td>
                  <td class="px-5 py-3 text-right text-body">{{ formatPercent(conversionRate(c), lang()) }}</td>
                  <td class="px-5 py-3 text-right text-muted">{{ formatDate(c.sentAt, lang()) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </ng-container>
  `,
})
export class ReportsPageComponent {
  private mkt = inject(MktService);
  private transloco = inject(TranslocoService);

  readonly lang = signal(this.transloco.getActiveLang());
  readonly sends = SENDS_SERIES;

  protected formatNumber = formatNumber;
  protected formatPercent = formatPercent;
  protected formatDate = formatDate;
  protected openRate = openRate;
  protected clickRate = clickRate;
  protected conversionRate = conversionRate;
  protected listName = (id: number) => getList(id)?.name ?? '—';

  readonly m = computed(() => computeMetrics(this.mkt.campaigns(), this.mkt.contacts()));
  readonly byStatus = computed(() => contactsByStatus(this.mkt.contacts()));
  readonly sent = computed(() => this.mkt.campaigns().filter((c) => c.status === 'enviada'));
  readonly totalSent = computed(() => this.sent().reduce((s, c) => s + c.sent, 0));
  readonly donutSeries = computed(() => {
    const b = this.byStatus();
    return [b.ativo, b.inativo, b.descadastrado];
  });

  readonly trendOptions = computed<ApexOptions>(() => ({
    chart: { type: 'line' },
    xaxis: { categories: SENDS_SERIES.categories },
    yaxis: { labels: { formatter: (v) => formatCompact(v, this.lang()) } },
    legend: { show: true, position: 'top' },
    colors: ['#465fff', '#12b76a', '#f79009'],
    stroke: { curve: 'smooth', width: 3 },
  }));

  readonly donutOptions = computed<ApexOptions>(() => {
    const t = (k: string) => this.transloco.translate(k);
    return {
      chart: { type: 'donut' },
      labels: [t('contacts.statuses.ativo'), t('contacts.statuses.inativo'), t('contacts.statuses.descadastrado')],
      legend: { position: 'bottom' },
      colors: ['#12b76a', '#667085', '#f04438'],
      dataLabels: { enabled: true },
    };
  });

  constructor() {
    usePageTitle('reports.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }
}
