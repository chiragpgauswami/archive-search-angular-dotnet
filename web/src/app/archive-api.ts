import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export const API = 'http://localhost:5234/api';
export type Role = 'viewer' | 'auditor';

// The API serialises the Classification enum as a number; accept a string too.
const CLASSES = ['Public', 'Internal', 'Confidential'];
export const classLabel = (c: number | string) => (typeof c === 'number' ? CLASSES[c] : c);

export interface DocSummary { id: number; title: string; sourceSystem: string; category: string;
  classification: number | string; archivedOn: string; snippet: string }
export interface Doc extends Omit<DocSummary, 'snippet'> { retainUntil: string; body: string }
export interface Paged { items: DocSummary[]; total: number; page: number; pageSize: number }
export interface Facets { categories: string[]; sources: string[] }
export interface AskResponse { answer: string; citations: { id: number; title: string }[] }

@Injectable({ providedIn: 'root' })
export class ArchiveApi {
  private readonly http = inject(HttpClient);
  readonly role = signal<Role>('viewer');
  // The role header stands in for real auth; the server filters by it.
  readonly headers = computed(() => ({ 'X-Role': this.role() }));

  ask(question: string) {
    return firstValueFrom(this.http.post<AskResponse>(`${API}/ask`, { question }, { headers: this.headers() }));
  }
}
