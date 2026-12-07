import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ArchiveApi } from './archive-api';
import { App } from './app';

describe('App', () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [App], providers: [provideHttpClient(), provideHttpClientTesting()],
  }));

  it('switching role clears selection and filters and sends the new role', () => {
    const app = TestBed.createComponent(App).componentInstance;
    app.selectedId.set(3);
    app.category.set('Contract');
    app.source.set('SAP ECC 6.0');
    app.setRole('auditor');
    expect(TestBed.inject(ArchiveApi).role()).toBe('auditor');
    expect(app.selectedId()).toBeNull();
    expect(app.category()).toBeNull();
    expect(app.source()).toBeNull();
    expect(TestBed.inject(ArchiveApi).headers()).toEqual({ 'X-Role': 'auditor' });
  });

  it('changing a filter sends the list back to page 1', () => {
    const app = TestBed.createComponent(App).componentInstance;
    app.page.set(3);
    app.category.set('Invoice');
    expect(app.page()).toBe(1);
  });

  it('requests documents with the role header and active filters', async () => {
    const fixture = TestBed.createComponent(App);
    const http = TestBed.inject(HttpTestingController);
    fixture.componentInstance.category.set('Audit');
    fixture.detectChanges();
    TestBed.tick();
    const req = http.expectOne((r) => r.url.endsWith('/api/documents') && r.params.get('category') === 'Audit');
    expect(req.request.headers.get('X-Role')).toBe('viewer');
    req.flush({ items: [], total: 0, page: 1, pageSize: 8 });
  });
});
