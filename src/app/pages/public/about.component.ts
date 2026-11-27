import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { IconComponent } from '../../components/ui/icon-base.component';

const VALUES = [
  { icon: 'target', key: 'mission' },
  { icon: 'shield-check', key: 'trust' },
  { icon: 'zap', key: 'speed' },
];
const STATS = [
  { value: '+8 mi', key: 'sent' },
  { value: '12k+', key: 'brands' },
  { value: '99,2%', key: 'deliverability' },
  { value: '64', key: 'team' },
];

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('about.title') }}</h1>
        <p class="mt-4 text-lg text-muted">{{ t('about.subtitle') }}</p>
      </div>

      <div class="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
        @for (s of stats; track s.key) {
          <div class="surface-card rounded-2xl border p-5 text-center">
            <p class="text-2xl font-bold text-heading sm:text-3xl">{{ s.value }}</p>
            <p class="mt-1 text-xs text-muted">{{ t('about.stats.' + s.key) }}</p>
          </div>
        }
      </div>

      <div class="mt-12 grid gap-6 md:grid-cols-3">
        @for (v of values; track v.key) {
          <div class="surface-card rounded-2xl border p-6">
            <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <app-icon [name]="v.icon" [size]="24" />
            </span>
            <h3 class="mt-5 text-lg font-semibold text-heading">{{ t('about.values.' + v.key + '.title') }}</h3>
            <p class="mt-2 text-sm text-muted">{{ t('about.values.' + v.key + '.desc') }}</p>
          </div>
        }
      </div>

      <div class="surface-card mt-12 rounded-2xl border p-8 text-center">
        <h2 class="text-xl font-semibold text-heading">{{ t('about.story.title') }}</h2>
        <p class="mx-auto mt-3 max-w-2xl text-sm text-muted">{{ t('about.story.body') }}</p>
      </div>
    </div>
  `,
})
export class AboutPageComponent {
  readonly values = VALUES;
  readonly stats = STATS;
  constructor() {
    usePageTitle('about.title');
  }
}
