import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { AutomationStepComponent } from './automation-step.component';
import { IconComponent } from '../ui/icon-base.component';
import type { AutomationStep } from '../../data/types';

/** Vertical list of automation steps with connectors between them. */
@Component({
  selector: 'app-flow-builder',
  standalone: true,
  imports: [AutomationStepComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-lg">
      @for (step of steps; track step.id; let i = $index) {
        <app-automation-step [step]="step" />
        @if (i < steps.length - 1) {
          <div class="flex justify-center py-1.5" aria-hidden="true">
            <span class="surface-card flex h-7 w-7 items-center justify-center rounded-full border border-themed text-muted">
              <app-icon name="arrow-down" [size]="14" />
            </span>
          </div>
        }
      }
    </div>
  `,
})
export class FlowBuilderComponent {
  @Input() steps: AutomationStep[] = [];
}
