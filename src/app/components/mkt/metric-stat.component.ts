import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { IconComponent } from '../ui/icon-base.component';

/** Compact open/click % stat with optional trend, used on campaign detail. */
@Component({
  selector: 'app-metric-stat',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-xl border border-themed p-4">
      <div class="flex items-center gap-2 text-muted">
        <app-icon [name]="icon" [size]="16" />
        <span class="text-xs font-medium">{{ label }}</span>
      </div>
      <div class="mt-2 flex items-end gap-2">
        <span class="text-2xl font-bold text-heading">{{ value }}</span>
        @if (trend) {
          <span
            [class]="
              'mb-1 inline-flex items-center gap-0.5 text-xs font-medium ' +
              (trend === 'up' ? 'text-success-600 dark:text-success-500' : 'text-error-600 dark:text-error-500')
            "
          >
            <app-icon [name]="trend === 'up' ? 'arrow-up' : 'arrow-down'" [size]="12" [strokeWidth]="2.5" />
            {{ trendValue }}
          </span>
        }
      </div>
    </div>
  `,
})
export class MetricStatComponent {
  /** label, e.g. "Abertura" */
  @Input() label = '';
  /** already-formatted value, e.g. "42,6%" */
  @Input() value = '';
  @Input() icon = '';
  @Input() trend?: 'up' | 'down';
  @Input() trendValue?: string;
}
