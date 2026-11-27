import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { MktService } from '../../core/services/mkt.service';
import { UiService } from '../../core/services/ui.service';
import type { Automation, TriggerType } from '../../data/types';
import { formatNumber, formatPercent } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { FlowBuilderComponent } from '../../components/mkt/flow-builder.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { BadgeComponent } from '../../components/ui/badge.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { IconComponent } from '../../components/ui/icon-base.component';

const TRIGGERS: TriggerType[] = ['inscricao', 'tag', 'data', 'clique'];

@Component({
  selector: 'app-automations-page',
  standalone: true,
  imports: [
    ReactiveFormsModule, TranslocoModule, PageHeaderComponent, FlowBuilderComponent, ModalComponent,
    BadgeComponent, FormFieldComponent, IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header
        [title]="t('automations.title')"
        [subtitle]="t('automations.subtitle')"
        [crumbs]="[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('automations.title') }]"
        [hasAction]="true"
      >
        <button type="button" (click)="openModal()" class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="plus" [size]="16" /> {{ t('automations.new') }}
        </button>
      </app-page-header>

      <div class="grid gap-5 lg:grid-cols-[340px_1fr]">
        <div class="space-y-3">
          @for (a of mkt.automations(); track a.id) {
            <button
              type="button"
              (click)="selectedId.set(a.id)"
              [class]="'surface-card w-full rounded-2xl border p-4 text-left transition hover:shadow-theme-md ' + (current()?.id === a.id ? 'border-brand-500 ring-1 ring-brand-500' : '')"
            >
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <p class="truncate text-sm font-semibold text-heading">{{ a.name }}</p>
                  <p class="mt-0.5 text-xs text-muted">{{ t('flow.trigger.' + a.trigger) }}</p>
                </div>
                <app-badge [color]="a.status === 'ativo' ? 'success' : 'gray'" [dot]="true">{{ t('automations.statuses.' + a.status) }}</app-badge>
              </div>
              <div class="mt-3 flex gap-4 text-xs text-muted">
                <span>{{ t('automations.active', { count: a.active }) }}</span>
                <span>{{ formatPercent(a.conversionRate, lang()) }} {{ t('automations.conv') }}</span>
              </div>
            </button>
          }
        </div>

        @if (current(); as c) {
          <div class="surface-card rounded-2xl border p-6">
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-themed pb-4">
              <div>
                <h2 class="text-lg font-semibold text-heading">{{ c.name }}</h2>
                <p class="mt-0.5 text-sm text-muted">{{ t('flow.trigger.' + c.trigger) }} · {{ t('automations.completed', { count: c.completed }) }}</p>
              </div>
              <div class="flex items-center gap-3">
                <span class="text-sm font-medium text-heading">{{ formatNumber(c.active, lang()) }} {{ t('automations.inFlow') }}</span>
                <button
                  type="button"
                  (click)="toggle(c)"
                  [class]="
                    'flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium transition ' +
                    (c.status === 'ativo'
                      ? 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
                      : 'bg-brand-500 text-white hover:bg-brand-600')
                  "
                >
                  <app-icon [name]="c.status === 'ativo' ? 'pause' : 'play'" [size]="16" />
                  {{ t(c.status === 'ativo' ? 'automations.pause' : 'automations.activate') }}
                </button>
              </div>
            </div>

            <div class="mt-6">
              <app-flow-builder [steps]="c.steps" />
            </div>
          </div>
        }
      </div>

      <app-modal [open]="modalOpen()" (closed)="modalOpen.set(false)" [title]="t('automations.new')" [subtitle]="t('automations.form.subtitle')">
        <form [formGroup]="form" class="space-y-5">
          <app-form-field [control]="$any(form.get('name'))" name="name" [label]="t('automations.form.name')" [placeholder]="t('automations.form.namePh')" [errorText]="t('automations.form.errors.name')" />
          <app-form-field [control]="$any(form.get('trigger'))" name="trigger" control-type="select" [label]="t('automations.form.trigger')">
            @for (tr of triggers; track tr) { <option [value]="tr">{{ t('flow.trigger.' + tr) }}</option> }
          </app-form-field>
          <div class="flex justify-end gap-2 border-t border-themed pt-4">
            <button type="button" (click)="modalOpen.set(false)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">{{ t('common.cancel') }}</button>
            <button type="button" (click)="save()" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">{{ t('automations.form.save') }}</button>
          </div>
        </form>
      </app-modal>
    </ng-container>
  `,
})
export class AutomationsPageComponent {
  mkt = inject(MktService);
  private ui = inject(UiService);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);

  readonly lang = signal(this.transloco.getActiveLang());
  readonly triggers = TRIGGERS;
  readonly modalOpen = signal(false);
  readonly selectedId = signal<number | null>(this.mkt.automations()[0]?.id ?? null);

  protected formatNumber = formatNumber;
  protected formatPercent = formatPercent;

  readonly current = computed(() => {
    const arr = this.mkt.automations();
    return arr.find((a) => a.id === this.selectedId()) ?? arr[0] ?? null;
  });

  form = this.fb.group({
    name: ['', Validators.required],
    trigger: ['inscricao' as TriggerType, Validators.required],
  });

  constructor() {
    usePageTitle('automations.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  openModal() {
    this.form.reset({ name: '', trigger: 'inscricao' });
    this.modalOpen.set(true);
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const a = this.mkt.createAutomation(v.name!, v.trigger as TriggerType);
    this.selectedId.set(a.id);
    this.ui.notifySuccess(this.transloco.translate('automations.created'));
    this.modalOpen.set(false);
  }

  toggle(a: Automation) {
    this.mkt.toggleAutomation(a.id);
    this.ui.notifySuccess(this.transloco.translate(a.status === 'ativo' ? 'automations.paused' : 'automations.activated'));
  }
}
