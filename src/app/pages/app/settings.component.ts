import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { TabsComponent, type TabItem } from '../../components/ui/tabs.component';
import { SwitchToggleComponent } from '../../components/ui/switch-toggle.component';
import { BadgeComponent } from '../../components/ui/badge.component';
import { IconComponent } from '../../components/ui/icon-base.component';

const INPUT_CLS = 'h-11 w-full rounded-lg border border-themed bg-card-bg px-3.5 text-sm text-body focus-ring surface-card';

interface NotifPref {
  key: 'campaignSent' | 'weeklyReport' | 'lowQuota' | 'newSubscriber';
  on: boolean;
}

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, PageHeaderComponent, TabsComponent, SwitchToggleComponent, BadgeComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header
        [title]="t('settings.title')"
        [subtitle]="t('settings.subtitle')"
        [crumbs]="[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('settings.title') }]"
      />

      <app-tabs [tabs]="tabs()" [value]="tab()" (onChange)="tab.set($event)">
        @switch (tab()) {
          @case (0) {
            <div class="surface-card max-w-xl space-y-5 rounded-2xl border p-6">
              <div>
                <label class="mb-2 block text-sm font-medium text-heading">{{ t('settings.profile.name') }}</label>
                <input [class]="inputCls" [(ngModel)]="name" name="name" />
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-heading">{{ t('settings.profile.email') }}</label>
                <input [class]="inputCls" [value]="auth.user()?.email ?? ''" disabled />
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-heading">{{ t('settings.profile.company') }}</label>
                <input [class]="inputCls" [(ngModel)]="company" name="company" />
              </div>
              <button type="button" (click)="saveProfile()" class="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600">{{ t('settings.save') }}</button>
            </div>
          }
          @case (1) {
            <div class="surface-card max-w-2xl rounded-2xl border p-6">
              <ul class="divide-y divide-themed">
                @for (s of senders; track s.email) {
                  <li class="flex items-center justify-between py-3">
                    <div class="flex items-center gap-3">
                      <span class="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                        <app-icon name="mail" [size]="16" />
                      </span>
                      <div>
                        <p class="text-sm font-medium text-heading">{{ s.name }}</p>
                        <p class="text-xs text-muted">{{ s.email }}</p>
                      </div>
                    </div>
                    <app-badge [color]="s.verified ? 'success' : 'warning'" [icon]="s.verified ? 'check-circle' : 'clock'">
                      {{ t(s.verified ? 'settings.senders.verified' : 'settings.senders.pending') }}
                    </app-badge>
                  </li>
                }
              </ul>
            </div>
          }
          @case (2) {
            <div class="surface-card max-w-2xl rounded-2xl border p-6">
              <p class="mb-4 text-sm text-muted">{{ t('settings.domain.desc') }}</p>
              <ul class="space-y-3">
                @for (r of records; track r.type) {
                  <li class="flex items-center justify-between rounded-xl border border-themed p-4">
                    <div>
                      <p class="text-sm font-medium text-heading">{{ r.type }}</p>
                      <p class="font-mono text-xs text-muted">{{ r.host }}</p>
                    </div>
                    <app-badge [color]="r.ok ? 'success' : 'error'" [dot]="true">{{ t(r.ok ? 'settings.domain.ok' : 'settings.domain.missing') }}</app-badge>
                  </li>
                }
              </ul>
            </div>
          }
          @case (3) {
            <div class="surface-card max-w-2xl rounded-2xl border p-6">
              <ul class="divide-y divide-themed">
                @for (p of prefs(); track p.key) {
                  <li class="flex items-center justify-between py-4">
                    <div>
                      <p class="text-sm font-medium text-heading">{{ t('settings.notifications.' + p.key + '.title') }}</p>
                      <p class="text-xs text-muted">{{ t('settings.notifications.' + p.key + '.desc') }}</p>
                    </div>
                    <app-switch-toggle [checked]="p.on" (changed)="togglePref(p.key, $event)" />
                  </li>
                }
              </ul>
            </div>
          }
        }
      </app-tabs>
    </ng-container>
  `,
})
export class SettingsPageComponent {
  auth = inject(AuthService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly inputCls = INPUT_CLS;
  readonly tab = signal(0);

  name = this.auth.user()?.name ?? '';
  company = this.auth.user()?.company ?? '';

  readonly senders = [
    { email: 'growth@empresa.com', name: 'Growth', verified: true },
    { email: 'noticias@empresa.com', name: 'Newsletter', verified: true },
    { email: 'vendas@empresa.com', name: 'Vendas', verified: false },
  ];

  readonly records = [
    { type: 'SPF', host: 'empresa.com', ok: true },
    { type: 'DKIM', host: 'mail._domainkey.empresa.com', ok: true },
    { type: 'DMARC', host: '_dmarc.empresa.com', ok: false },
  ];

  readonly prefs = signal<NotifPref[]>([
    { key: 'campaignSent', on: true },
    { key: 'weeklyReport', on: true },
    { key: 'lowQuota', on: false },
    { key: 'newSubscriber', on: false },
  ]);

  readonly tabs = signal<TabItem[]>([
    { label: this.transloco.translate('settings.tabs.profile'), icon: 'user' },
    { label: this.transloco.translate('settings.tabs.senders'), icon: 'mail' },
    { label: this.transloco.translate('settings.tabs.domain'), icon: 'globe' },
    { label: this.transloco.translate('settings.tabs.notifications'), icon: 'bell' },
  ]);

  constructor() {
    usePageTitle('settings.title');
    this.transloco.langChanges$.subscribe(() => {
      this.tabs.set([
        { label: this.transloco.translate('settings.tabs.profile'), icon: 'user' },
        { label: this.transloco.translate('settings.tabs.senders'), icon: 'mail' },
        { label: this.transloco.translate('settings.tabs.domain'), icon: 'globe' },
        { label: this.transloco.translate('settings.tabs.notifications'), icon: 'bell' },
      ]);
    });
  }

  saveProfile() {
    this.auth.updateProfile({ name: this.name, company: this.company });
    this.ui.notifySuccess(this.transloco.translate('settings.saved'));
  }

  togglePref(key: NotifPref['key'], on: boolean) {
    this.prefs.update((arr) => arr.map((p) => (p.key === key ? { ...p, on } : p)));
    this.ui.notifySuccess(this.transloco.translate('settings.saved'));
  }
}
