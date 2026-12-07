import { Component, computed, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';

interface Doc { id: number; title: string; category: string; snippet: string }
interface Paged { items: Doc[]; total: number; page: number; pageSize: number }

const API = 'http://localhost:5234/api/documents';
const PAGE_SIZE = 8;

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  // Writable signals: what the user controls.
  readonly query = signal('');
  readonly page = signal(1);

  // RxJS only where time matters: debounce typing, then back to a signal.
  private readonly debouncedQuery = toSignal(
    toObservable(this.query).pipe(
      map((q) => q.trim()),
      debounceTime(300),
      distinctUntilChanged(),
    ),
    { initialValue: '' },
  );

  // Signal-driven fetch: re-runs when debouncedQuery or page change, cancels stale requests.
  readonly results = httpResource<Paged>(() => ({
    url: API,
    params: { q: this.debouncedQuery(), page: this.page(), pageSize: PAGE_SIZE },
  }));

  // Derived state: no manual syncing.
  readonly total = computed(() => this.results.value()?.total ?? 0);
  readonly pages = computed(() => Math.max(1, Math.ceil(this.total() / PAGE_SIZE)));
  readonly canPrev = computed(() => this.page() > 1);
  readonly canNext = computed(() => this.page() < this.pages());

  onInput(value: string) {
    this.query.set(value);
    this.page.set(1);
  }

  prev() { this.page.update((p) => p - 1); }
  next() { this.page.update((p) => p + 1); }
}
