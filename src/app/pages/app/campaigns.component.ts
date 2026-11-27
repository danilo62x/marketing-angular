import { ChangeDetectionStrategy, Component, TemplateRef, computed, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { MktService, type CampaignDraft } from '../../core/services/mkt.service';
import { UiService } from '../../core/services/ui.service';
import { filterCampaigns, openRate, clickRate, conversionRate } from '../../data/query';
import { getList } from '../../data/mock';
import type { Campaign, CampaignStatus } from '../../data/types';
import { formatNumber, formatPercent, formatDateTime } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, type DataColumn } from '../../components/ui/data-table.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { DrawerComponent } from '../../components/mkt/drawer.component';
import { FilterBarComponent, selectClass } from '../../components/mkt/filter-bar.component';
import { StatusPillComponent } from '../../components/mkt/status-pill.component';
import { MetricStatComponent } from '../../components/mkt/metric-stat.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { IconComponent } from '../../components/ui/icon-base.component';

const STATUSES: CampaignStatus[] = ['rascunho', 'agendada', 'enviada'];

@Component({
  selector: 'app-campaigns-page',
  standalone: true,
  imports: [
    ReactiveFormsModule, TranslocoModule, PageHeaderComponent, DataTableComponent, ModalComponent,
    DrawerComponent, FilterBarComponent, StatusPillComponent, MetricStatComponent, FormFieldComponent, IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header
        [title]="t('campaigns.title')"
        [subtitle]="t('campaigns.subtitle')"
        [crumbs]="[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('campaigns.title') }]"
        [hasAction]="true"
      >
        <button type="button" (click)="openModal()" class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="plus" [size]="16" /> {{ t('campaigns.new') }}
        </button>
      </app-page-header>

      <app-filter-bar [search]="search()" (searchChange)="search.set($event)">
        <select [value]="statusFilter()" (change)="statusFilter.set($any($event.target).value)" [class]="selectClass">
          <option value="">{{ t('campaigns.filters.allStatuses') }}</option>
          @for (s of statuses; track s) {
            <option [value]="s">{{ t('campaigns.statuses.' + s) }}</option>
          }
        </select>
      </app-filter-bar>

      <app-data-table [columns]="columns()" [data]="rows()" [pageSize]="10" [searchable]="false" />

      <!-- Cell templates -->
      <ng-template #nameTpl let-c>
        <button type="button" (click)="detail.set(c)" class="text-left">
          <p class="font-medium text-heading hover:text-brand-600">{{ c.name }}</p>
          <p class="text-xs text-muted">{{ c.subject }}</p>
        </button>
      </ng-template>
      <ng-template #statusTpl let-c><app-status-pill [status]="c.status" /></ng-template>
      <ng-template #listTpl let-c><span class="text-muted">{{ listName(c.listId) }}</span></ng-template>
      <ng-template #recipientsTpl let-c>{{ formatNumber(c.recipients, lang()) }}</ng-template>
      <ng-template #openTpl let-c>{{ c.status === 'enviada' ? formatPercent(openRate(c), lang()) : '—' }}</ng-template>
      <ng-template #clickTpl let-c>{{ c.status === 'enviada' ? formatPercent(clickRate(c), lang()) : '—' }}</ng-template>
      <ng-template #actionsTpl let-c>
        <div class="flex justify-end gap-1">
          @if (c.status !== 'enviada') {
            <button type="button" (click)="send(c)" class="rounded-md p-1.5 text-muted hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-500/10" [attr.aria-label]="t('campaigns.send')" [title]="t('campaigns.send')">
              <app-icon name="send" [size]="16" />
            </button>
          }
          <button type="button" (click)="remove(c)" class="rounded-md p-1.5 text-muted hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/10" [attr.aria-label]="t('common.delete')">
            <app-icon name="trash" [size]="16" />
          </button>
        </div>
      </ng-template>

      <!-- Create modal -->
      <app-modal [open]="modalOpen()" (closed)="modalOpen.set(false)" [title]="t('campaigns.new')" [subtitle]="t('campaigns.form.subtitle')" size="lg">
        <form [formGroup]="form" class="space-y-5">
          <app-form-field [control]="$any(form.get('name'))" name="name" [label]="t('campaigns.form.name')" [placeholder]="t('campaigns.form.namePh')" [errorText]="t('campaigns.form.errors.name')" />
          <app-form-field [control]="$any(form.get('subject'))" name="subject" [label]="t('campaigns.form.subjectField')" [placeholder]="t('campaigns.form.subjectPh')" [errorText]="t('campaigns.form.errors.subject')" />
          <div class="grid gap-5 sm:grid-cols-2">
            <app-form-field [control]="$any(form.get('sender'))" name="sender" [label]="t('campaigns.form.sender')" [errorText]="t('campaigns.form.errors.sender')" />
            <app-form-field [control]="$any(form.get('listId'))" name="listId" control-type="select" [label]="t('campaigns.form.list')">
              @for (l of mkt.lists(); track l.id) { <option [value]="l.id">{{ l.name }}</option> }
            </app-form-field>
          </div>
          <app-form-field [control]="$any(form.get('body'))" name="body" control-type="textarea" [rows]="6" [label]="t('campaigns.form.body')" [placeholder]="t('campaigns.form.bodyPh')" [hint]="t('campaigns.form.bodyHint')" [errorText]="t('campaigns.form.errors.body')" />
          <app-form-field [control]="$any(form.get('scheduledAt'))" name="scheduledAt" type="datetime-local" [label]="t('campaigns.form.schedule')" [hint]="t('campaigns.form.scheduleHint')" />
          <div class="flex justify-end gap-2 border-t border-themed pt-4">
            <button type="button" (click)="modalOpen.set(false)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">{{ t('common.cancel') }}</button>
            <button type="button" (click)="save()" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">{{ t('campaigns.form.save') }}</button>
          </div>
        </form>
      </app-modal>

      <!-- Detail drawer -->
      <app-drawer [open]="detail() !== null" (closed)="detail.set(null)" [title]="detail()?.name" [subtitle]="detail()?.subject" width="lg">
        @if (detail(); as d) {
          <div class="space-y-6">
            <div class="flex items-center gap-3">
              <app-status-pill [status]="d.status" />
              <span class="text-xs text-muted">{{ listName(d.listId) }}</span>
            </div>

            <dl class="grid grid-cols-2 gap-3 text-sm">
              <div><dt class="text-xs text-muted">{{ t('campaigns.detail.sender') }}</dt><dd class="text-body">{{ d.sender }}</dd></div>
              <div><dt class="text-xs text-muted">{{ t('campaigns.detail.recipients') }}</dt><dd class="text-body">{{ formatNumber(d.recipients, lang()) }}</dd></div>
              <div><dt class="text-xs text-muted">{{ t('campaigns.detail.scheduled') }}</dt><dd class="text-body">{{ formatDateTime(d.scheduledAt, lang()) }}</dd></div>
              <div><dt class="text-xs text-muted">{{ t('campaigns.detail.sentAt') }}</dt><dd class="text-body">{{ formatDateTime(d.sentAt, lang()) }}</dd></div>
            </dl>

            @if (d.status === 'enviada') {
              <div class="grid grid-cols-2 gap-3">
                <app-metric-stat [label]="t('campaigns.columns.openRate')" [value]="formatPercent(openRate(d), lang())" icon="mail-open" trend="up" trendValue="3,1%" />
                <app-metric-stat [label]="t('campaigns.columns.clickRate')" [value]="formatPercent(clickRate(d), lang())" icon="mouse-pointer-click" trend="up" trendValue="1,2%" />
                <app-metric-stat [label]="t('campaigns.detail.conversion')" [value]="formatPercent(conversionRate(d), lang())" icon="target" />
                <app-metric-stat [label]="t('campaigns.detail.sent')" [value]="formatNumber(d.sent, lang())" icon="send" />
              </div>
            } @else {
              <p class="rounded-lg border border-dashed border-themed p-4 text-center text-sm text-muted">{{ t('campaigns.detail.noMetrics') }}</p>
            }

            <div>
              <p class="mb-2 text-xs font-medium text-muted">{{ t('campaigns.detail.preview') }}</p>
              <div class="rounded-xl border border-themed bg-gray-50 p-4 text-sm text-body dark:bg-gray-900">
                <p class="mb-2 font-semibold text-heading">{{ d.subject }}</p>
                <p class="whitespace-pre-line text-muted">{{ d.body }}</p>
              </div>
            </div>

            @if (d.status !== 'enviada') {
              <button type="button" (click)="sendDetail(d)" class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white hover:bg-brand-600">
                <app-icon name="send" [size]="16" /> {{ t('campaigns.send') }}
              </button>
            }
          </div>
        }
      </app-drawer>
    </ng-container>
  `,
})
export class CampaignsPageComponent {
  mkt = inject(MktService);
  private ui = inject(UiService);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);

  readonly lang = signal(this.transloco.getActiveLang());
  readonly statuses = STATUSES;
  readonly selectClass = selectClass;

  readonly search = signal('');
  readonly statusFilter = signal('');
  readonly modalOpen = signal(false);
  readonly detail = signal<Campaign | null>(null);

  protected formatNumber = formatNumber;
  protected formatPercent = formatPercent;
  protected formatDateTime = formatDateTime;
  protected openRate = openRate;
  protected clickRate = clickRate;
  protected conversionRate = conversionRate;
  protected listName = (id: number) => getList(id)?.name ?? '—';

  private nameTpl = viewChild<TemplateRef<{ $implicit: Campaign }>>('nameTpl');
  private statusTpl = viewChild<TemplateRef<{ $implicit: Campaign }>>('statusTpl');
  private listTpl = viewChild<TemplateRef<{ $implicit: Campaign }>>('listTpl');
  private recipientsTpl = viewChild<TemplateRef<{ $implicit: Campaign }>>('recipientsTpl');
  private openTpl = viewChild<TemplateRef<{ $implicit: Campaign }>>('openTpl');
  private clickTpl = viewChild<TemplateRef<{ $implicit: Campaign }>>('clickTpl');
  private actionsTpl = viewChild<TemplateRef<{ $implicit: Campaign }>>('actionsTpl');

  readonly rows = computed(() => filterCampaigns(this.mkt.campaigns(), { query: this.search(), status: this.statusFilter() }));

  readonly columns = computed<DataColumn<Campaign>[]>(() => {
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'name', header: t('campaigns.columns.name'), cell: this.nameTpl() },
      { key: 'status', header: t('campaigns.columns.status'), cell: this.statusTpl() },
      { key: 'list', header: t('campaigns.columns.list'), sortable: false, accessor: (c) => c.listId, cell: this.listTpl() },
      { key: 'recipients', header: t('campaigns.columns.recipients'), accessor: (c) => c.recipients, cell: this.recipientsTpl() },
      { key: 'openRate', header: t('campaigns.columns.openRate'), accessor: (c) => openRate(c), cell: this.openTpl() },
      { key: 'clickRate', header: t('campaigns.columns.clickRate'), accessor: (c) => clickRate(c), cell: this.clickTpl() },
      { key: 'actions', header: '', sortable: false, align: 'right', cell: this.actionsTpl() },
    ];
  });

  form = this.fb.group({
    name: ['', Validators.required],
    subject: ['', Validators.required],
    sender: ['Growth <growth@empresa.com>', Validators.required],
    listId: [1, Validators.min(1)],
    body: ['', [Validators.required, Validators.minLength(10)]],
    scheduledAt: [''],
  });

  constructor() {
    usePageTitle('campaigns.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  openModal() {
    const first = this.mkt.lists()[0]?.id ?? 1;
    this.form.reset({ name: '', subject: '', sender: 'Growth <growth@empresa.com>', listId: first, body: '', scheduledAt: '' });
    this.modalOpen.set(true);
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const draft: CampaignDraft = {
      name: v.name!, subject: v.subject!, sender: v.sender!, listId: Number(v.listId), body: v.body!, scheduledAt: v.scheduledAt ?? '',
    };
    this.mkt.createCampaign(draft);
    this.ui.notifySuccess(this.transloco.translate(draft.scheduledAt ? 'campaigns.scheduled' : 'campaigns.draftSaved'));
    this.modalOpen.set(false);
  }

  send(c: Campaign) {
    this.mkt.sendCampaign(c.id);
    this.ui.notifySuccess(this.transloco.translate('campaigns.sent'));
  }

  sendDetail(c: Campaign) {
    this.mkt.sendCampaign(c.id);
    this.ui.notifySuccess(this.transloco.translate('campaigns.sent'));
    this.detail.set(null);
  }

  remove(c: Campaign) {
    this.mkt.removeCampaign(c.id);
    this.ui.notifySuccess(this.transloco.translate('campaigns.removed'));
  }
}
