import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { MktService } from '../../core/services/mkt.service';
import { UiService } from '../../core/services/ui.service';
import type { EmailTemplate, TemplateCategory } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { EmailTemplateCardComponent } from '../../components/mkt/email-template-card.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { FilterBarComponent, selectClass } from '../../components/mkt/filter-bar.component';

const CATEGORIES: TemplateCategory[] = ['newsletter', 'promocao', 'boasvindas', 'transacional', 'evento'];

@Component({
  selector: 'app-templates-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, EmailTemplateCardComponent, ModalComponent, FilterBarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header
        [title]="t('templates.title')"
        [subtitle]="t('templates.subtitle')"
        [crumbs]="[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('templates.title') }]"
      />

      <app-filter-bar [searchable]="false">
        <select [value]="category()" (change)="category.set($any($event.target).value)" [class]="selectClass">
          <option value="">{{ t('templates.filters.all') }}</option>
          @for (c of categories; track c) { <option [value]="c">{{ t('templates.categories.' + c) }}</option> }
        </select>
      </app-filter-bar>

      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        @for (tpl of rows(); track tpl.id) {
          <app-email-template-card [template]="tpl" (preview)="preview.set($event)" (use)="use($event)" />
        }
      </div>

      <app-modal [open]="preview() !== null" (closed)="preview.set(null)" [title]="preview()?.name" [subtitle]="preview() ? t('templates.categories.' + preview()!.category) : ''" size="lg">
        @if (preview(); as p) {
          <div class="rounded-xl border border-themed bg-gray-50 p-6 dark:bg-gray-900">
            <div class="mx-auto max-w-md space-y-3 rounded-lg bg-white p-6 shadow-theme-sm dark:bg-gray-dark">
              <div class="h-8 w-2/3 rounded" [style.backgroundColor]="p.color"></div>
              <div class="h-3 w-full rounded bg-gray-200 dark:bg-gray-700"></div>
              <div class="h-3 w-full rounded bg-gray-200 dark:bg-gray-700"></div>
              <div class="h-3 w-4/5 rounded bg-gray-200 dark:bg-gray-700"></div>
              <div class="h-24 w-full rounded bg-gray-100 dark:bg-gray-800"></div>
              <div class="h-3 w-full rounded bg-gray-200 dark:bg-gray-700"></div>
              <div class="h-3 w-3/5 rounded bg-gray-200 dark:bg-gray-700"></div>
              <div class="mx-auto mt-2 h-9 w-1/2 rounded-lg" [style.backgroundColor]="p.color"></div>
            </div>
          </div>
        }
      </app-modal>
    </ng-container>
  `,
})
export class TemplatesPageComponent {
  private mkt = inject(MktService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly categories = CATEGORIES;
  readonly selectClass = selectClass;
  readonly category = signal('');
  readonly preview = signal<EmailTemplate | null>(null);

  readonly rows = computed(() => {
    const c = this.category();
    const all = this.mkt.templates();
    return c ? all.filter((tpl) => tpl.category === c) : all;
  });

  constructor() {
    usePageTitle('templates.title');
  }

  use(tpl: EmailTemplate) {
    this.ui.notifySuccess(this.transloco.translate('templates.usedToast', { name: tpl.name }));
  }
}
