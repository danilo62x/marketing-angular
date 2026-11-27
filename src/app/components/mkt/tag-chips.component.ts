import { ChangeDetectionStrategy, Component, Input, computed, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-tag-chips',
  standalone: true,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-1" *transloco="let t">
      @for (tag of shown(); track tag) {
        <span
          class="inline-flex items-center rounded-md bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
        >
          {{ t('tags.' + tag) }}
        </span>
      }
      @if (extra() > 0) {
        <span class="text-xs text-muted">+{{ extra() }}</span>
      }
    </div>
  `,
})
export class TagChipsComponent {
  @Input() set tags(v: string[]) {
    this._tags.set(v ?? []);
  }
  private _tags = signal<string[]>([]);
  @Input() set max(v: number) {
    this._max.set(v);
  }
  private _max = signal(3);

  readonly shown = computed(() => this._tags().slice(0, this._max()));
  readonly extra = computed(() => this._tags().length - this.shown().length);
}
