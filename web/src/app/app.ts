import { httpResource } from '@angular/common/http';
import { Component, inject, linkedSignal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { API, ArchiveApi, Facets, Paged, Role } from './archive-api';
import { AskPanel } from './ask-panel';
import { DocDetail } from './doc-detail';
import { DocList } from './doc-list';
import { SearchBar } from './search-bar';

const PAGE_SIZE = 8;

@Component({
  selector: 'app-root',
  imports: [SearchBar, DocList, DocDetail, AskPanel],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly api = inject(ArchiveApi);
  readonly query = signal('');
  readonly category = signal<string | null>(null);
  readonly source = signal<string | null>(null);
  readonly selectedId = signal<number | null>(null);

  // Debounce only the typing; filters apply at once.
  private readonly debounced = toSignal(
    toObservable(this.query).pipe(map((q) => q.trim()), debounceTime(300), distinctUntilChanged()),
    { initialValue: '' },
  );
  // Any change to what is searched sends the list back to page 1.
  readonly page = linkedSignal({
    source: () => [this.debounced(), this.category(), this.source(), this.api.role()] as const,
    computation: () => 1,
  });

  readonly facets = httpResource<Facets>(() => ({ url: `${API}/documents/facets`, headers: this.api.headers() }));
  readonly results = httpResource<Paged>(() => {
    const [q, category, source] = [this.debounced(), this.category(), this.source()];
    return {
      url: `${API}/documents`,
      headers: this.api.headers(),
      params: { page: this.page(), pageSize: PAGE_SIZE, ...(q ? { q } : {}), ...(category ? { category } : {}), ...(source ? { source } : {}) },
    };
  });

  setRole(role: Role) {
    this.api.role.set(role);
    // Facets and visible documents differ per role, so nothing from the old role may linger.
    this.selectedId.set(null);
    this.category.set(null);
    this.source.set(null);
  }

  open(id: number) {
    this.selectedId.set(id);
    if (matchMedia('(max-width: 899px)').matches) document.getElementById('detail')?.scrollIntoView({ block: 'start' });
  }
}
