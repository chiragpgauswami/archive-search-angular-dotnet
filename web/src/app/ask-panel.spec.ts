import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ArchiveApi } from './archive-api';
import { AskPanel } from './ask-panel';

describe('AskPanel', () => {
  let http: HttpTestingController;
  let panel: AskPanel;
  let el: HTMLElement;
  let fixture: ReturnType<typeof TestBed.createComponent<AskPanel>>;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AskPanel], providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AskPanel);
    panel = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  const reply = async (fn: (r: ReturnType<typeof http.expectOne>) => void) => {
    const p = panel.submit(null, 'termination notice?');
    fn(http.expectOne((r) => r.url.endsWith('/api/ask')));
    await p;
    fixture.detectChanges();
  };

  it('shows the answer and opens the cited document when a citation is clicked', async () => {
    const opened: number[] = [];
    panel.open.subscribe((id) => opened.push(id));
    await reply((r) => r.flush({ answer: '90 days.', citations: [{ id: 2, title: 'Supplier agreement' }] }));
    expect(el.textContent).toContain('90 days.');
    el.querySelector<HTMLButtonElement>('.src')!.click();
    expect(opened).toEqual([2]);
  });

  it('explains a missing API key on 503', async () => {
    await reply((r) => r.flush({ error: 'x' }, { status: 503, statusText: 'Service Unavailable' }));
    expect(el.querySelector('[role=alert]')?.textContent).toContain('not configured');
  });

  it('shows a generic error on other failures', async () => {
    await reply((r) => r.flush('boom', { status: 500, statusText: 'Server Error' }));
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Something went wrong');
  });

  it('drops the answer when the role changes', async () => {
    await reply((r) => r.flush({ answer: 'secret', citations: [] }));
    TestBed.inject(ArchiveApi).role.set('auditor');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.textContent).not.toContain('secret');
  });
});
