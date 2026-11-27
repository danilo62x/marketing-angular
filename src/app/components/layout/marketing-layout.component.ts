import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MarketingNavbarComponent } from './marketing-navbar.component';
import { MarketingFooterComponent } from './marketing-footer.component';
import { ToastStackComponent } from '../ui/toast-stack.component';
import { CookieBannerComponent } from '../ui/cookie-banner.component';

@Component({
  selector: 'app-marketing-layout',
  standalone: true,
  imports: [RouterOutlet, MarketingNavbarComponent, MarketingFooterComponent, ToastStackComponent, CookieBannerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen flex-col" style="background-color: var(--tx-body-bg)">
      <app-marketing-navbar />
      <main class="flex-1">
        <router-outlet />
      </main>
      <app-marketing-footer />
      <app-toast-stack />
      <app-cookie-banner />
    </div>
  `,
})
export class MarketingLayoutComponent {}
