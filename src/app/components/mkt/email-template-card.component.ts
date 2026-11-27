import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';
import { formatDate } from '../../lib/format';
import type { EmailTemplate } from '../../data/types';

@Component({
  selector: 'app-email-template-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card group overflow-hidden rounded-2xl border transition hover:shadow-theme-md" *transloco="let t">
      <!-- Preview thumbnail — a lightweight faux email layout -->
      <button
        type="button"
        (click)="preview.emit(template)"
        class="relative block h-40 w-full overflow-hidden bg-gray-50 dark:bg-gray-900"
        [attr.aria-label]="t('templates.preview')"
      >
        <div class="absolute inset-x-0 top-0 h-2" [style.backgroundColor]="template.color"></div>
        <div class="mx-auto mt-6 w-3/4 space-y-2 rounded-lg bg-white p-3 shadow-theme-sm dark:bg-gray-dark">
          <div class="h-6 w-1/2 rounded" [style.backgroundColor]="template.color"></div>
          <div class="h-2 w-full rounded bg-gray-200 dark:bg-gray-700"></div>
          <div class="h-2 w-5/6 rounded bg-gray-200 dark:bg-gray-700"></div>
          <div class="h-2 w-2/3 rounded bg-gray-200 dark:bg-gray-700"></div>
          <div class="mt-1 h-5 w-1/3 rounded" [style.backgroundColor]="template.color"></div>
        </div>
        <span class="absolute inset-0 flex items-center justify-center bg-gray-900/0 opacity-0 transition group-hover:bg-gray-900/40 group-hover:opacity-100">
          <span class="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-medium text-heading">
            <app-icon name="eye" [size]="16" /> {{ t('templates.preview') }}
          </span>
        </span>
      </button>

      <div class="p-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-semibold text-heading">{{ template.name }}</h3>
          <span class="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
            {{ t('templates.categories.' + template.category) }}
          </span>
        </div>
        <p class="mt-1 text-xs text-muted">
          {{ t('templates.uses', { count: template.uses }) }} · {{ formatDate(template.updatedAt, lang()) }}
        </p>
        <button
          type="button"
          (click)="use.emit(template)"
          class="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:border-brand-300 hover:text-brand-600"
        >
          <app-icon name="mail" [size]="15" /> {{ t('templates.use') }}
        </button>
      </div>
    </div>
  `,
})
export class EmailTemplateCardComponent {
  private transloco = inject(TranslocoService);
  readonly lang = signal(this.transloco.getActiveLang());

  @Input({ required: true }) template!: EmailTemplate;
  @Output() use = new EventEmitter<EmailTemplate>();
  @Output() preview = new EventEmitter<EmailTemplate>();

  protected formatDate = formatDate;

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }
}
