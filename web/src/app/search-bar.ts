import { Component, input, model } from '@angular/core';
import { Facets } from './archive-api';

@Component({
  selector: 'app-search-bar',
  template: `
    <input type="search" class="q" placeholder="Search title or text, e.g. invoice, GDPR, retention"
      aria-label="Search documents" [value]="query()" (input)="query.set($any($event.target).value)" />
    @if (facets(); as f) {
      <div class="chips" role="group" aria-label="Filter by category">
        @for (c of f.categories; track c) {
          <button type="button" class="chip" [attr.aria-pressed]="category() === c"
            (click)="category.set(category() === c ? null : c)">{{ c }}</button>
        }
      </div>
      <div class="chips" role="group" aria-label="Filter by source system">
        @for (s of f.sources; track s) {
          <button type="button" class="chip" [attr.aria-pressed]="source() === s"
            (click)="source.set(source() === s ? null : s)">{{ s }}</button>
        }
      </div>
    }
  `,
  styles: `
    :host { display: grid; gap: 10px; }
    .q { width: 100%; min-height: 44px; padding: 0 14px; border: 1px solid var(--line); border-radius: var(--r); background: var(--surface); }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip { min-height: 32px; padding: 0 12px; border: 1px solid var(--line); border-radius: 99px; background: var(--surface); font-size: 13px;
      transition: background-color 150ms var(--ease-out), transform 120ms var(--ease-out); }
    .chip:active { transform: scale(.97); }
    .chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
    @media (pointer: coarse) { .chip { min-height: 44px; } }
    @media (hover: hover) and (pointer: fine) { .chip[aria-pressed='false']:hover { background: var(--accent-soft); } }
  `,
})
export class SearchBar {
  readonly facets = input<Facets>();
  readonly query = model('');
  readonly category = model<string | null>(null);
  readonly source = model<string | null>(null);
}
