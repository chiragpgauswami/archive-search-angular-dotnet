import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }),
  );

  it('resets to page 1 and updates the query signal when typing', () => {
    const app = TestBed.createComponent(App).componentInstance;
    app.next();
    app.onInput('sap');
    expect(app.query()).toBe('sap');
    expect(app.page()).toBe(1);
  });

  it('derives page count and prev/next availability from the response', async () => {
    const fixture = TestBed.createComponent(App);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    TestBed.tick();
    http.expectOne((r) => r.url.endsWith('/api/documents')).flush({
      items: [{ id: 1, title: 'A', category: 'Invoice', snippet: 's' }],
      total: 20, page: 1, pageSize: 8,
    });
    await fixture.whenStable();
    const app = fixture.componentInstance;
    expect(app.pages()).toBe(3);
    expect(app.canPrev()).toBe(false);
    expect(app.canNext()).toBe(true);
  });
});
