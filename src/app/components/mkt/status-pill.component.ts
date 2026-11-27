import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { BadgeComponent } from '../ui/badge.component';
import type { CampaignStatus } from '../../data/types';

const MAP: Record<CampaignStatus, { color: 'gray' | 'warning' | 'success'; icon: string }> = {
  rascunho: { color: 'gray', icon: 'file-text' },
  agendada: { color: 'warning', icon: 'clock' },
  enviada: { color: 'success', icon: 'check-circle' },
};

@Component({
  selector: 'app-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-badge [color]="cfg.color" [icon]="cfg.icon">{{ 'campaigns.statuses.' + status | transloco }}</app-badge>
  `,
})
export class StatusPillComponent {
  @Input({ required: true }) status!: CampaignStatus;

  get cfg() {
    return MAP[this.status];
  }
}
