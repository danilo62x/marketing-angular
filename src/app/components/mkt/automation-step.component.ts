import { ChangeDetectionStrategy, Component, Input, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';
import { formatPercent } from '../../lib/format';
import type { AutomationStep, StepType } from '../../data/types';

const STYLES: Record<StepType, { icon: string; ring: string; bg: string; fg: string }> = {
  gatilho: { icon: 'zap', ring: 'border-brand-300 dark:border-brand-500/40', bg: 'bg-brand-50 dark:bg-brand-500/15', fg: 'text-brand-600 dark:text-brand-400' },
  email: { icon: 'mail', ring: 'border-themed', bg: 'bg-blue-light-50 dark:bg-blue-light-500/15', fg: 'text-blue-light-600 dark:text-blue-light-500' },
  espera: { icon: 'clock', ring: 'border-dashed border-themed', bg: 'bg-warning-50 dark:bg-warning-500/15', fg: 'text-warning-600 dark:text-warning-500' },
  condicao: { icon: 'git-branch', ring: 'border-themed', bg: 'bg-gray-100 dark:bg-gray-800', fg: 'text-gray-600 dark:text-gray-300' },
};

@Component({
  selector: 'app-automation-step',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="'flex items-start gap-3 rounded-xl border p-4 surface-card ' + s.ring" *transloco="let t">
      <span [class]="'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ' + s.bg + ' ' + s.fg">
        <app-icon [name]="s.icon" [size]="20" />
      </span>
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <span [class]="'text-[11px] font-semibold uppercase tracking-wide ' + s.fg">
            {{ t('flow.types.' + step.type) }}
          </span>
        </div>
        <p class="mt-0.5 truncate text-sm font-medium text-heading">
          {{ step.title.startsWith('flow.') ? t(step.title) : step.title }}
        </p>
        <p class="text-xs text-muted">{{ step.detail }}</p>
        @if (step.type === 'email' && step.openRate !== undefined) {
          <div class="mt-2 flex gap-4 text-xs text-muted">
            <span class="inline-flex items-center gap-1">
              <app-icon name="mail-open" [size]="13" /> {{ formatPercent(step.openRate, lang()) }}
            </span>
            <span class="inline-flex items-center gap-1">
              <app-icon name="mouse-pointer-click" [size]="13" /> {{ formatPercent(step.clickRate ?? 0, lang()) }}
            </span>
          </div>
        }
      </div>
    </div>
  `,
})
export class AutomationStepComponent {
  private transloco = inject(TranslocoService);
  readonly lang = signal(this.transloco.getActiveLang());

  @Input({ required: true }) step!: AutomationStep;
  protected formatPercent = formatPercent;

  get s() {
    return STYLES[this.step.type];
  }

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }
}
