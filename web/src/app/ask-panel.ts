import { HttpErrorResponse } from '@angular/common/http';
import { Component, effect, inject, output, signal, untracked } from '@angular/core';
import { ArchiveApi, AskResponse } from './archive-api';

type State =
  | { s: 'idle' } | { s: 'loading' }
  | { s: 'done'; res: AskResponse } | { s: 'error'; msg: string };

const EXAMPLES = ['What notice is needed to terminate the Northwind agreement?', 'How long do we keep financial records?'];

@Component({
  selector: 'app-ask-panel',
  template: `
    <section class="card" aria-labelledby="ask-h">
      <h2 id="ask-h">Ask the archive</h2>
      <form (submit)="submit($event, q.value)">
        <input #q type="text" maxlength="500" aria-label="Question" placeholder="Ask about the documents you can access" />
        <button type="submit" class="btn primary" [disabled]="state().s === 'loading'">Ask</button>
      </form>
      <div class="chips">
        @for (e of examples; track e) { <button type="button" class="ex" (click)="q.value = e; submit(null, e)">{{ e }}</button> }
      </div>
      <div class="out" aria-live="polite" [attr.aria-busy]="state().s === 'loading'">
        @let st = state();
        @if (st.s === 'loading') {
          <p class="muted">Searching documents and asking the model…</p>
        } @else if (st.s === 'error') {
          <p class="error" role="alert">{{ st.msg }}</p>
        } @else if (st.s === 'done') {
          <p class="answer">{{ st.res.answer }}</p>
          @if (st.res.citations.length) {
            <p class="muted cite">Sources:
              @for (c of st.res.citations; track c.id) {
                <button type="button" class="src" (click)="open.emit(c.id)">#{{ c.id }} {{ c.title }}</button>
              }
            </p>
          }
        }
      </div>
    </section>
  `,
  styles: `
    h2 { font-size: 15px; margin-bottom: 10px; }
    form { display: flex; gap: 8px; }
    input { flex: 1; min-width: 0; min-height: 44px; padding: 0 14px; border: 1px solid var(--line); border-radius: var(--r); }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .ex { padding: 4px 10px; min-height: 32px; font-size: 12px; text-align: left; border: 1px dashed var(--line); border-radius: 99px; background: none; color: var(--muted); }
    @media (pointer: coarse) { .ex { min-height: 44px; } }
    .out:not(:empty) { margin-top: 12px; }
    .answer { line-height: 1.6; max-width: 65ch; }
    .error { color: var(--danger); }
    .cite { margin-top: 8px; font-size: 13px; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .src { min-height: 32px; padding: 0 10px; border: 1px solid var(--accent); border-radius: 99px; background: var(--accent-soft); color: var(--accent); font-size: 12px;
      transition: transform 120ms var(--ease-out); }
    .src:active { transform: scale(.97); }
    @media (pointer: coarse) { .src { min-height: 44px; } }
    @media (hover: hover) and (pointer: fine) { .ex:hover { color: var(--ink); border-color: #b9b9b0; } }
  `,
})
export class AskPanel {
  private readonly api = inject(ArchiveApi);
  readonly open = output<number>();
  protected readonly examples = EXAMPLES;
  readonly state = signal<State>({ s: 'idle' });
  private seq = 0;

  constructor() {
    // An answer was written for one role; drop it (and any in-flight reply) when the role changes.
    effect(() => { this.api.role(); untracked(() => { this.seq++; this.state.set({ s: 'idle' }); }); });
  }

  async submit(e: Event | null, question: string) {
    e?.preventDefault();
    question = question.trim();
    if (!question) return;
    const mine = ++this.seq;
    this.state.set({ s: 'loading' });
    try {
      const res = await this.api.ask(question);
      if (mine === this.seq) this.state.set({ s: 'done', res });
    } catch (err) {
      if (mine !== this.seq) return;
      const status = (err as HttpErrorResponse).status;
      const msg = status === 503 ? 'AI is not configured on the server (missing API key).'
        : status === 400 ? 'Please ask a question of 1 to 500 characters.'
        : 'Something went wrong. Please try again.';
      this.state.set({ s: 'error', msg });
    }
  }
}
