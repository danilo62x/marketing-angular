import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { MktService } from '../../core/services/mkt.service';
import { UiService } from '../../core/services/ui.service';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { ListCardComponent } from '../../components/mkt/list-card.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-lists-page',
  standalone: true,
  imports: [
    ReactiveFormsModule, TranslocoModule, PageHeaderComponent, ListCardComponent, ModalComponent,
    EmptyStateComponent, FormFieldComponent, IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header
        [title]="t('lists.title')"
        [subtitle]="t('lists.subtitle')"
        [crumbs]="[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('lists.title') }]"
        [hasAction]="true"
      >
        <button type="button" (click)="openModal()" class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="plus" [size]="16" /> {{ t('lists.new') }}
        </button>
      </app-page-header>

      @if (mkt.lists().length === 0) {
        <app-empty-state icon="list" [title]="t('lists.emptyTitle')" [description]="t('lists.emptyDesc')" />
      } @else {
        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          @for (l of mkt.lists(); track l.id) {
            <app-list-card [list]="l" [removable]="true" (remove)="remove($event)" />
          }
        </div>
      }

      <app-modal [open]="modalOpen()" (closed)="modalOpen.set(false)" [title]="t('lists.new')" [subtitle]="t('lists.form.subtitle')">
        <form [formGroup]="form" class="space-y-5">
          <app-form-field [control]="$any(form.get('name'))" name="name" [label]="t('lists.form.name')" [placeholder]="t('lists.form.namePh')" [errorText]="t('lists.form.errors.name')" />
          <app-form-field [control]="$any(form.get('criteria'))" name="criteria" control-type="textarea" [rows]="3" [label]="t('lists.form.criteria')" [placeholder]="t('lists.form.criteriaPh')" [hint]="t('lists.form.criteriaHint')" [errorText]="t('lists.form.errors.criteria')" />
          <div class="flex justify-end gap-2 border-t border-themed pt-4">
            <button type="button" (click)="modalOpen.set(false)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">{{ t('common.cancel') }}</button>
            <button type="button" (click)="save()" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">{{ t('lists.form.save') }}</button>
          </div>
        </form>
      </app-modal>
    </ng-container>
  `,
})
export class ListsPageComponent {
  mkt = inject(MktService);
  private ui = inject(UiService);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);

  readonly modalOpen = signal(false);

  form = this.fb.group({
    name: ['', Validators.required],
    criteria: ['', Validators.required],
  });

  constructor() {
    usePageTitle('lists.title');
  }

  openModal() {
    this.form.reset({ name: '', criteria: '' });
    this.modalOpen.set(true);
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.mkt.createSegment(v.name!, v.criteria!);
    this.ui.notifySuccess(this.transloco.translate('lists.created'));
    this.modalOpen.set(false);
  }

  remove(id: number) {
    this.mkt.removeList(id);
    this.ui.notifySuccess(this.transloco.translate('lists.removed'));
  }
}
