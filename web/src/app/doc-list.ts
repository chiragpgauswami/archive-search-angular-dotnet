import { HttpResourceRef } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { Paged, classLabel } from './archive-api';

@Component({
  selector: 'app-doc-list',
  imports: [DatePipe],
  template: `
    <div aria-live="polite" [attr.aria-busy]="res().isLoading()">
      @if (res().error()) {
        <p class="msg error" role="alert">Could not load documents. Is the API running on port 5234?</p>
      } @else if (res().value(); as r) {
        <p class="muted count">{{ r.total }} document{{ r.total === 1 ? '' : 's' }}</p>
        <ul>
          @for (d of r.items; track d.id) {
            <li>
              <button type="button" class="row" [class.sel]="d.id === selectedId()" [attr.aria-current]="d.id === selectedId()"
                (click)="picked.emit(d.id)">
                <span class="meta"><span class="badge" [class]="'badge ' + label(d.classification)">{{ label(d.classification) }}</span>
                  <span class="muted">{{ d.sourceSystem }} · {{ d.archivedOn | date: 'mediumDate' }}</span></span>
                <strong>{{ d.title }}</strong>
                <span class="muted snip">{{ d.snippet }}</span>
              </button>
            </li>
          } @empty {
            <li class="msg muted">No documents match. Try fewer filters.</li>
          }
        </ul>
        <nav class="pager" aria-label="Pages">
          <button type="button" class="btn" [disabled]="page() <= 1" (click)="pageChange.emit(page() - 1)">Prev</button>
          <span class="muted">Page {{ page() }} / {{ pages() }}</span>
          <button type="button" class="btn" [disabled]="page() >= pages()" (click)="pageChange.emit(page() + 1)">Next</button>
        </nav>
      } @else {
        <p class="msg muted">Loading…</p>
      }
    </div>
  `,
  styles: `
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
    .count { margin-bottom: 8px; font-size: 13px; }
    .row { display: grid; gap: 2px; width: 100%; min-height: 44px; text-align: left; padding: 10px 12px; background: var(--surface);
      border: 1px solid var(--line); border-radius: var(--r); transition: border-color 150ms var(--ease-out), transform 120ms var(--ease-out); }
    .row:active { transform: scale(.99); }
    .row.sel { border-color: var(--accent); box-shadow: inset 3px 0 0 var(--accent); }
    .meta { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 12px; }
    .snip { font-size: 13px; }
    .msg { padding: 24px 0; text-align: center; }
    .error { color: var(--danger); }
    .pager { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; }
    @media (hover: hover) and (pointer: fine) { .row:hover { border-color: #b9b9b0; } }
  `,
})
export class DocList {
  readonly res = input.required<HttpResourceRef<Paged | undefined>>();
  readonly selectedId = input<number | null>(null);
  readonly page = input(1);
  readonly picked = output<number>();
  readonly pageChange = output<number>();
  protected readonly label = classLabel;
  protected readonly pages = computed(() => {
    const r = this.res().value();
    return r ? Math.max(1, Math.ceil(r.total / r.pageSize)) : 1;
  });
}
