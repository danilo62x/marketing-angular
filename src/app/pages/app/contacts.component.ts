import { ChangeDetectionStrategy, Component, TemplateRef, computed, inject, signal, viewChild } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { MktService } from '../../core/services/mkt.service';
import { UiService } from '../../core/services/ui.service';
import { filterContacts } from '../../data/query';
import { ALL_TAGS, getList } from '../../data/mock';
import type { Contact, ContactStatus } from '../../data/types';
import { formatDate } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, type DataColumn } from '../../components/ui/data-table.component';
import { BadgeComponent } from '../../components/ui/badge.component';
import { DrawerComponent } from '../../components/mkt/drawer.component';
import { FilterBarComponent, selectClass } from '../../components/mkt/filter-bar.component';
import { TagChipsComponent } from '../../components/mkt/tag-chips.component';
import { MetricStatComponent } from '../../components/mkt/metric-stat.component';
import { IconComponent } from '../../components/ui/icon-base.component';

const STATUS_COLOR: Record<ContactStatus, 'success' | 'gray' | 'error'> = {
  ativo: 'success',
  inativo: 'gray',
  descadastrado: 'error',
};

@Component({
  selector: 'app-contacts-page',
  standalone: true,
  imports: [
    TranslocoModule, PageHeaderComponent, DataTableComponent, BadgeComponent, DrawerComponent,
    FilterBarComponent, TagChipsComponent, MetricStatComponent, IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header
        [title]="t('contacts.title')"
        [subtitle]="t('contacts.subtitle')"
        [crumbs]="[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('contacts.title') }]"
        [hasAction]="true"
      >
        <button type="button" (click)="importContacts()" class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="upload-cloud" [size]="16" /> {{ t('contacts.import') }}
        </button>
      </app-page-header>

      <app-filter-bar [search]="search()" (searchChange)="search.set($event)">
        <select [value]="statusFilter()" (change)="statusFilter.set($any($event.target).value)" [class]="selectClass">
          <option value="">{{ t('contacts.filters.allStatuses') }}</option>
          @for (s of contactStatuses; track s) { <option [value]="s">{{ t('contacts.statuses.' + s) }}</option> }
        </select>
        <select [value]="tagFilter()" (change)="tagFilter.set($any($event.target).value)" [class]="selectClass">
          <option value="">{{ t('contacts.filters.allTags') }}</option>
          @for (tag of allTags; track tag) { <option [value]="tag">{{ t('tags.' + tag) }}</option> }
        </select>
        <select [value]="listFilter()" (change)="listFilter.set($any($event.target).value)" [class]="selectClass">
          <option value="">{{ t('contacts.filters.allLists') }}</option>
          @for (l of mkt.lists(); track l.id) { <option [value]="l.id">{{ l.name }}</option> }
        </select>
      </app-filter-bar>

      <app-data-table [columns]="columns()" [data]="rows()" [pageSize]="12" [searchable]="false" />

      <ng-template #nameTpl let-c>
        <button type="button" (click)="detail.set(c)" class="flex items-center gap-3 text-left">
          <span class="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">{{ initials(c.name) }}</span>
          <div>
            <p class="font-medium text-heading hover:text-brand-600">{{ c.name }}</p>
            <p class="text-xs text-muted">{{ c.email }}</p>
          </div>
        </button>
      </ng-template>
      <ng-template #tagsTpl let-c><app-tag-chips [tags]="c.tags" [max]="2" /></ng-template>
      <ng-template #engagementTpl let-c>
        <div class="flex items-center gap-2">
          <span class="h-1.5 w-16 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
            <span [class]="'block h-full rounded-full ' + barColor(c.engagement)" [style.width.%]="c.engagement"></span>
          </span>
          <span class="text-xs text-muted">{{ c.engagement }}</span>
        </div>
      </ng-template>
      <ng-template #statusTpl let-c><app-badge [color]="statusColor(c.status)">{{ t('contacts.statuses.' + c.status) }}</app-badge></ng-template>
      <ng-template #actionsTpl let-c>
        <div class="flex justify-end">
          <button type="button" (click)="remove(c)" class="rounded-md p-1.5 text-muted hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/10" [attr.aria-label]="t('common.delete')">
            <app-icon name="trash" [size]="16" />
          </button>
        </div>
      </ng-template>

      <app-drawer [open]="detail() !== null" (closed)="detail.set(null)" [title]="detail()?.name" [subtitle]="detail()?.email">
        @if (detail(); as d) {
          <div class="space-y-6">
            <div class="flex flex-wrap items-center gap-2">
              <app-badge [color]="statusColor(d.status)">{{ t('contacts.statuses.' + d.status) }}</app-badge>
              <span class="text-xs text-muted">{{ d.location }}</span>
            </div>

            <div class="grid grid-cols-3 gap-3">
              <app-metric-stat [label]="t('contacts.detail.received')" [value]="'' + d.received" icon="mail" />
              <app-metric-stat [label]="t('contacts.detail.opens')" [value]="'' + d.opens" icon="mail-open" />
              <app-metric-stat [label]="t('contacts.detail.clicks')" [value]="'' + d.clicks" icon="mouse-pointer-click" />
            </div>

            <div>
              <p class="mb-2 text-xs font-medium text-muted">{{ t('contacts.detail.engagement') }}</p>
              <div class="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                <span class="block h-full rounded-full bg-brand-500" [style.width.%]="d.engagement"></span>
              </div>
              <p class="mt-1 text-right text-xs text-muted">{{ d.engagement }}/100</p>
            </div>

            <div>
              <p class="mb-2 text-xs font-medium text-muted">{{ t('contacts.columns.tags') }}</p>
              <app-tag-chips [tags]="d.tags" [max]="10" />
            </div>

            <div>
              <p class="mb-2 text-xs font-medium text-muted">{{ t('contacts.detail.lists') }}</p>
              <div class="flex flex-wrap gap-1.5">
                @for (id of d.lists; track id) {
                  <span class="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">{{ listName(id) }}</span>
                }
              </div>
            </div>

            <p class="text-xs text-muted">{{ t('contacts.detail.subscribed') }}: {{ formatDate(d.subscribedAt, lang()) }}</p>
          </div>
        }
      </app-drawer>
    </ng-container>
  `,
})
export class ContactsPageComponent {
  mkt = inject(MktService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly lang = signal(this.transloco.getActiveLang());
  readonly selectClass = selectClass;
  readonly contactStatuses: ContactStatus[] = ['ativo', 'inativo', 'descadastrado'];
  readonly allTags = ALL_TAGS;

  readonly search = signal('');
  readonly statusFilter = signal('');
  readonly tagFilter = signal('');
  readonly listFilter = signal('');
  readonly detail = signal<Contact | null>(null);

  protected formatDate = formatDate;
  protected statusColor = (s: ContactStatus) => STATUS_COLOR[s];
  protected listName = (id: number) => getList(id)?.name ?? `#${id}`;
  protected initials = (name: string) => name.split(' ').slice(0, 2).map((w) => w[0]).join('');
  protected barColor = (e: number) => (e >= 60 ? 'bg-success-500' : e >= 30 ? 'bg-warning-500' : 'bg-error-500');

  private nameTpl = viewChild<TemplateRef<{ $implicit: Contact }>>('nameTpl');
  private tagsTpl = viewChild<TemplateRef<{ $implicit: Contact }>>('tagsTpl');
  private engagementTpl = viewChild<TemplateRef<{ $implicit: Contact }>>('engagementTpl');
  private statusTpl = viewChild<TemplateRef<{ $implicit: Contact }>>('statusTpl');
  private actionsTpl = viewChild<TemplateRef<{ $implicit: Contact }>>('actionsTpl');

  readonly rows = computed(() =>
    filterContacts(this.mkt.contacts(), {
      query: this.search(),
      status: this.statusFilter(),
      tag: this.tagFilter(),
      listId: this.listFilter() ? Number(this.listFilter()) : undefined,
    })
  );

  readonly columns = computed<DataColumn<Contact>[]>(() => {
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'name', header: t('contacts.columns.name'), cell: this.nameTpl() },
      { key: 'tags', header: t('contacts.columns.tags'), sortable: false, cell: this.tagsTpl() },
      { key: 'engagement', header: t('contacts.columns.engagement'), accessor: (c) => c.engagement, cell: this.engagementTpl() },
      { key: 'status', header: t('contacts.columns.status'), cell: this.statusTpl() },
      { key: 'actions', header: '', sortable: false, align: 'right', cell: this.actionsTpl() },
    ];
  });

  constructor() {
    usePageTitle('contacts.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  importContacts() {
    const n = this.mkt.importContacts();
    this.ui.notifySuccess(this.transloco.translate('contacts.imported', { count: n }));
  }

  remove(c: Contact) {
    this.mkt.removeContact(c.id);
    this.ui.notifySuccess(this.transloco.translate('contacts.removed'));
  }
}
