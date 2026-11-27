import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';

/** Search input + a slot for <select> filters + an optional action button. */
@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center" *transloco="let t">
      @if (searchable) {
        <div class="relative w-full sm:max-w-xs">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <app-icon name="search" [size]="16" />
          </span>
          <input
            [ngModel]="search"
            (ngModelChange)="searchChange.emit($event)"
            [placeholder]="t('common.search')"
            class="focus-ring surface-card h-10 w-full rounded-lg border border-themed bg-card-bg py-2 pl-9 pr-3 text-sm text-body"
          />
        </div>
      }
      <div class="flex flex-wrap items-center gap-2"><ng-content /></div>
      @if (hasAction) {
        <div class="sm:ml-auto"><ng-content select="[filterBarAction]" /></div>
      }
    </div>
  `,
})
export class FilterBarComponent {
  @Input() search = '';
  @Input() searchable = true;
  @Input() hasAction = false;
  @Output() searchChange = new EventEmitter<string>();
}

export const selectClass =
  'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card';
