import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { API, ArchiveApi, Doc, classLabel } from './archive-api';

@Component({
  selector: 'app-doc-detail',
  imports: [DatePipe],
  template: `
    <article class="card" aria-live="polite">
      @if (id() === null) {
        <p class="muted">Select a document to read it here.</p>
      } @else if (doc.error()) {
        <h2>{{ notFound() ? 'Not found or no access' : 'Could not load this document' }}</h2>
        <p class="muted">{{ notFound() ? 'It may not exist, or your role cannot see it.' : 'Please try again.' }}</p>
      } @else if (doc.value(); as d) {
        <h2>{{ d.title }}</h2>
        <dl>
          <dt>Classification</dt><dd><span class="badge" [class]="'badge ' + label(d.classification)">{{ label(d.classification) }}</span></dd>
          <dt>Category</dt><dd>{{ d.category }}</dd>
          <dt>Source system</dt><dd>{{ d.sourceSystem }}</dd>
          <dt>Archived</dt><dd>{{ d.archivedOn | date: 'mediumDate' }}</dd>
          <dt>Retain until</dt><dd>{{ d.retainUntil | date: 'mediumDate' }}</dd>
        </dl>
        <p class="body">{{ d.body }}</p>
      } @else {
        <p class="muted">Loading…</p>
      }
    </article>
  `,
  styles: `
    h2 { font-size: 18px; line-height: 1.3; margin-bottom: 12px; }
    dl { display: grid; grid-template-columns: max-content 1fr; gap: 4px 16px; margin: 0 0 16px; font-size: 13px; }
    dt { color: var(--muted); } dd { margin: 0; }
    .body { line-height: 1.65; max-width: 65ch; }
  `,
})
export class DocDetail {
  private readonly api = inject(ArchiveApi);
  readonly id = input<number | null>(null);
  protected readonly label = classLabel;
  protected readonly doc = httpResource<Doc>(() =>
    this.id() === null ? undefined : { url: `${API}/documents/${this.id()}`, headers: this.api.headers() });
  protected notFound = () => (this.doc.error() as HttpErrorResponse | undefined)?.status === 404;
}
