import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { IconComponent } from '../../components/ui/icon-base.component';

const GROUPS = [
  { icon: 'megaphone', key: 'campaigns', items: ['c1', 'c2', 'c3'] },
  { icon: 'workflow', key: 'automations', items: ['a1', 'a2', 'a3'] },
  { icon: 'list', key: 'audience', items: ['au1', 'au2', 'au3'] },
  { icon: 'bar-chart', key: 'analytics', items: ['an1', 'an2', 'an3'] },
];

@Component({
  selector: 'app-features-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('features.title') }}</h1>
        <p class="mt-3 text-muted">{{ t('features.subtitle') }}</p>
      </div>

      <div class="mt-12 grid gap-6 lg:grid-cols-2">
        @for (g of groups; track g.key) {
          <div class="surface-card rounded-2xl border p-6 md:p-8">
            <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <app-icon [name]="g.icon" [size]="24" />
            </span>
            <h2 class="mt-5 text-xl font-semibold text-heading">{{ t('features.groups.' + g.key + '.title') }}</h2>
            <p class="mt-2 text-sm text-muted">{{ t('features.groups.' + g.key + '.desc') }}</p>
            <ul class="mt-5 space-y-2.5">
              @for (it of g.items; track it) {
                <li class="flex items-start gap-2 text-sm text-body">
                  <app-icon name="check-circle" [size]="18" class="mt-0.5 shrink-0 text-success-500" />
                  {{ t('features.groups.' + g.key + '.items.' + it) }}
                </li>
              }
            </ul>
          </div>
        }
      </div>

      <div class="mt-12 text-center">
        <a routerLink="/registro" class="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600">
          {{ t('landing.hero.ctaPrimary') }} <app-icon name="arrow-right" [size]="18" />
        </a>
      </div>
    </div>
  `,
})
export class FeaturesPageComponent {
  readonly groups = GROUPS;
  constructor() {
    usePageTitle('features.title');
  }
}
