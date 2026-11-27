import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { formatCurrency } from '../../lib/format';
import { IconComponent } from '../../components/ui/icon-base.component';
import { SwitchToggleComponent } from '../../components/ui/switch-toggle.component';

interface Plan {
  id: string;
  monthly: number;
  yearly: number;
  contacts: string;
  popular?: boolean;
  features: string[];
}

const PLANS: Plan[] = [
  { id: 'free', monthly: 0, yearly: 0, contacts: '500', features: ['f1', 'f2', 'f3'] },
  { id: 'starter', monthly: 49, yearly: 39, contacts: '5.000', features: ['f1', 'f2', 'f3', 'f4'] },
  { id: 'growth', monthly: 129, yearly: 99, contacts: '25.000', popular: true, features: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'] },
  { id: 'scale', monthly: 299, yearly: 249, contacts: '100.000', features: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7'] },
];

@Component({
  selector: 'app-pricing-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent, SwitchToggleComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('pricing.title') }}</h1>
        <p class="mt-3 text-muted">{{ t('pricing.subtitle') }}</p>
        <div class="mt-6 flex items-center justify-center gap-3">
          <span [class]="'text-sm ' + (!yearly() ? 'font-semibold text-heading' : 'text-muted')">{{ t('pricing.monthly') }}</span>
          <app-switch-toggle [checked]="yearly()" (changed)="yearly.set($event)" />
          <span [class]="'text-sm ' + (yearly() ? 'font-semibold text-heading' : 'text-muted')">
            {{ t('pricing.yearly') }} <span class="text-success-600">{{ t('pricing.save') }}</span>
          </span>
        </div>
      </div>

      <div class="mt-12 grid gap-6 lg:grid-cols-4">
        @for (p of plans; track p.id) {
          <div [class]="'surface-card relative flex flex-col rounded-2xl border p-6 ' + (p.popular ? 'border-brand-500 shadow-theme-md ring-1 ring-brand-500' : '')">
            @if (p.popular) {
              <span class="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-3 py-1 text-xs font-medium text-white">{{ t('pricing.popular') }}</span>
            }
            <h3 class="text-lg font-semibold text-heading">{{ t('pricing.plans.' + p.id + '.name') }}</h3>
            <p class="mt-1 text-sm text-muted">{{ t('pricing.plans.' + p.id + '.desc') }}</p>
            <div class="mt-5">
              <span class="text-3xl font-bold text-heading">
                {{ price(p) === 0 ? t('pricing.freePrice') : formatCurrency(price(p), lang()) }}
              </span>
              @if (price(p) !== 0) { <span class="text-sm text-muted">/{{ t('pricing.perMonth') }}</span> }
            </div>
            <p class="mt-2 text-xs text-muted">{{ t('pricing.upToContacts', { count: p.contacts }) }}</p>
            <a
              routerLink="/registro"
              [class]="
                'mt-5 flex h-11 items-center justify-center rounded-lg text-sm font-medium transition ' +
                (p.popular
                  ? 'bg-brand-500 text-white hover:bg-brand-600'
                  : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800')
              "
            >
              {{ t('pricing.choose') }}
            </a>
            <ul class="mt-6 space-y-2.5 border-t border-themed pt-5">
              @for (f of p.features; track f) {
                <li class="flex items-start gap-2 text-sm text-body">
                  <app-icon name="check" [size]="16" class="mt-0.5 shrink-0 text-success-500" />
                  {{ t('pricing.features.' + f) }}
                </li>
              }
            </ul>
          </div>
        }
      </div>
    </div>
  `,
})
export class PricingPageComponent {
  private transloco = inject(TranslocoService);
  readonly lang = signal(this.transloco.getActiveLang());
  readonly yearly = signal(false);
  readonly plans = PLANS;

  protected formatCurrency = formatCurrency;
  protected price = (p: Plan) => (this.yearly() ? p.yearly : p.monthly);

  constructor() {
    usePageTitle('pricing.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }
}
