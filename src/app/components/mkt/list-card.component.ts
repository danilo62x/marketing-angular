import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';
import { formatNumber, formatPercent } from '../../lib/format';
import type { ContactList } from '../../data/types';

@Component({
  selector: 'app-list-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card group relative rounded-2xl border p-5 transition hover:shadow-theme-md" *transloco="let t">
      <div class="flex items-start justify-between">
        <span
          class="flex h-11 w-11 items-center justify-center rounded-xl text-white"
          [style.backgroundColor]="list.color"
        >
          <app-icon [name]="isSegment ? 'filter' : 'list'" [size]="20" />
        </span>
        <span
          [class]="
            'rounded-full px-2 py-0.5 text-[11px] font-medium ' +
            (isSegment
              ? 'bg-blue-light-50 text-blue-light-600 dark:bg-blue-light-500/15 dark:text-blue-light-500'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300')
          "
        >
          {{ t('lists.kinds.' + list.kind) }}
        </span>
      </div>

      <h3 class="mt-4 text-base font-semibold text-heading">{{ list.name }}</h3>
      <p class="mt-1 line-clamp-2 text-xs text-muted">{{ t(list.criteria) }}</p>

      <div class="mt-4 flex items-end justify-between border-t border-themed pt-4">
        <div>
          <p class="text-2xl font-bold text-heading">{{ formatNumber(list.count, lang()) }}</p>
          <p class="text-xs text-muted">{{ t('lists.contacts') }}</p>
        </div>
        <span
          [class]="
            'inline-flex items-center gap-1 text-xs font-medium ' +
            (up ? 'text-success-600 dark:text-success-500' : 'text-error-600 dark:text-error-500')
          "
        >
          <app-icon [name]="up ? 'trending-up' : 'trending-down'" [size]="14" />
          {{ formatPercent(abs(list.growth), lang()) }}
        </span>
      </div>

      @if (removable) {
        <button
          type="button"
          (click)="remove.emit(list.id)"
          class="absolute right-3 top-3 rounded-md p-1.5 text-muted opacity-0 transition hover:bg-error-50 hover:text-error-600 group-hover:opacity-100 dark:hover:bg-error-500/10"
          [attr.aria-label]="t('common.delete')"
        >
          <app-icon name="trash" [size]="15" />
        </button>
      }
    </div>
  `,
})
export class ListCardComponent {
  private transloco = inject(TranslocoService);
  readonly lang = signal(this.transloco.getActiveLang());

  @Input({ required: true }) list!: ContactList;
  @Input() removable = false;
  @Output() remove = new EventEmitter<number>();

  protected formatNumber = formatNumber;
  protected formatPercent = formatPercent;
  protected abs = Math.abs;

  get up() {
    return this.list.growth >= 0;
  }
  get isSegment() {
    return this.list.kind === 'segmento';
  }

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }
}
