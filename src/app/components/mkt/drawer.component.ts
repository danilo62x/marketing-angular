import { ChangeDetectionStrategy, Component, EventEmitter, HostListener, Input, Output, computed, signal } from '@angular/core';
import { IconComponent } from '../ui/icon-base.component';

type Width = 'md' | 'lg';
const WIDTH: Record<Width, string> = { md: 'max-w-md', lg: 'max-w-xl' };

/** Right-hand slide-over panel for campaign / contact detail. */
@Component({
  selector: 'app-drawer',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open) {
      <div class="fixed inset-0 z-[80] flex justify-end">
        <div class="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" (click)="closed.emit()"></div>
        <div [class]="'surface-card relative flex h-full w-full flex-col border-l shadow-theme-xl ' + widthClass()">
          <header class="flex items-start justify-between border-b border-themed px-5 py-4">
            <div class="min-w-0">
              @if (title) { <h3 class="truncate text-base font-semibold text-heading">{{ title }}</h3> }
              @if (subtitle) { <p class="mt-0.5 truncate text-xs text-muted">{{ subtitle }}</p> }
            </div>
            <button
              type="button"
              (click)="closed.emit()"
              aria-label="Fechar"
              class="ml-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <app-icon name="x" [size]="20" />
            </button>
          </header>
          <div class="flex-1 overflow-y-auto px-5 py-5"><ng-content /></div>
          @if (hasFooter) {
            <footer class="flex items-center justify-end gap-2 border-t border-themed px-5 py-3">
              <ng-content select="[drawerFooter]" />
            </footer>
          }
        </div>
      </div>
    }
  `,
})
export class DrawerComponent {
  @Input() open = false;
  @Input() title?: string;
  @Input() subtitle?: string;
  @Input() set width(v: Width) {
    this._width.set(v);
  }
  private _width = signal<Width>('md');
  @Input() hasFooter = false;
  @Output() closed = new EventEmitter<void>();

  readonly widthClass = computed(() => WIDTH[this._width()]);

  @HostListener('document:keydown.escape')
  onEsc() {
    if (this.open) this.closed.emit();
  }
}
