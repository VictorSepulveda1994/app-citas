import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { SQLiteDBConnection } from '@capacitor-community/sqlite';
import { Preferences } from '@capacitor/preferences';

import { Quote } from '../models/quote.model';
import { SqliteService } from './sqlite.service';

const QUOTES_STORAGE_KEY = 'app-frases-quotes';
const LEGACY_QUOTES_LOCAL_STORAGE_KEY = QUOTES_STORAGE_KEY;

interface QuotesStorageAdapter {
  readonly kind: 'sqlite' | 'preferences';
  init(): Promise<void>;
  load(): Promise<Quote[]>;
  saveAll(quotes: Quote[]): Promise<void>;
}

interface FallbackLoadResult {
  quotes: Quote[];
  migratedFromLegacyLocalStorage: boolean;
}

class PreferencesQuotesAdapter implements QuotesStorageAdapter {
  readonly kind = 'preferences' as const;

  async init(): Promise<void> {
    return Promise.resolve();
  }

  async load(): Promise<Quote[]> {
    const storedValue = await Preferences.get({ key: QUOTES_STORAGE_KEY });

    if (!storedValue.value) {
      return [];
    }

    try {
      return JSON.parse(storedValue.value) as Quote[];
    } catch {
      return [];
    }
  }

  async saveAll(quotes: Quote[]): Promise<void> {
    await Preferences.set({
      key: QUOTES_STORAGE_KEY,
      value: JSON.stringify(quotes),
    });
  }
}

class SqliteQuotesAdapter implements QuotesStorageAdapter {
  readonly kind = 'sqlite' as const;
  private connection?: SQLiteDBConnection;

  constructor(private readonly sqliteService: SqliteService) {}

  async init(): Promise<void> {
    const connection = await this.getConnection();

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS quotes (
        id TEXT PRIMARY KEY NOT NULL,
        text TEXT NOT NULL,
        author TEXT NOT NULL,
        createdAt TEXT NOT NULL
      );
    `);
  }

  async load(): Promise<Quote[]> {
    const connection = await this.getConnection();
    const result = await connection.query(
      'SELECT id, text, author, createdAt FROM quotes ORDER BY createdAt DESC;',
    );

    return (result.values ?? []).map((row) => ({
      id: String(row['id']),
      text: String(row['text']),
      author: String(row['author']),
      createdAt: String(row['createdAt']),
    }));
  }

  async saveAll(quotes: Quote[]): Promise<void> {
    const connection = await this.getConnection();

    await connection.execute('DELETE FROM quotes;');

    for (const quote of quotes) {
      await connection.run(
        'INSERT INTO quotes (id, text, author, createdAt) VALUES (?, ?, ?, ?);',
        [quote.id, quote.text, quote.author, quote.createdAt],
      );
    }

    await this.sqliteService.persistToStore();
  }

  private async getConnection(): Promise<SQLiteDBConnection> {
    if (this.connection) {
      return this.connection;
    }

    const connection = await this.sqliteService.getConnection();
    await connection.open();
    this.connection = connection;

    return connection;
  }
}

@Injectable({
  providedIn: 'root',
})
export class QuotesService {
  private readonly quotesSubject = new BehaviorSubject<Quote[]>([]);
  private readonly preferencesAdapter = new PreferencesQuotesAdapter();
  private initialized = false;
  private storageAdapter: QuotesStorageAdapter = this.preferencesAdapter;
  private lastFeaturedQuoteId: string | null = null;

  constructor(private readonly sqliteService: SqliteService) {}

  readonly quotes$ = this.quotesSubject.asObservable();

  get snapshot(): Quote[] {
    return this.quotesSubject.value;
  }

  get storageMode(): 'sqlite' | 'preferences' {
    return this.storageAdapter.kind;
  }

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    this.storageAdapter = await this.resolveAdapter();
    await this.storageAdapter.init();

    let quotes = await this.storageAdapter.load();

    if (!quotes.length) {
      const fallbackResult = await this.loadFallbackQuotes();
      quotes = fallbackResult.quotes;
      await this.storageAdapter.saveAll(quotes);

      if (fallbackResult.migratedFromLegacyLocalStorage) {
        this.clearLegacyLocalStorageQuotes();
      }
    }

    this.quotesSubject.next(quotes);
    this.initialized = true;
  }

  async refresh(): Promise<Quote[]> {
    await this.initialize();
    const quotes = await this.storageAdapter.load();
    this.quotesSubject.next(quotes);

    return quotes;
  }

  getFeaturedQuote(): Quote | null {
    if (!this.snapshot.length) {
      return null;
    }

    if (this.snapshot.length === 1) {
      const onlyQuote = this.snapshot[0] ?? null;
      this.lastFeaturedQuoteId = onlyQuote?.id ?? null;
      return onlyQuote;
    }

    const randomIndex = Math.floor(Math.random() * this.snapshot.length);
    let selectedQuote = this.snapshot[randomIndex] ?? null;

    if (selectedQuote?.id === this.lastFeaturedQuoteId) {
      const availableQuotes = this.snapshot.filter((quote) => quote.id !== this.lastFeaturedQuoteId);
      const fallbackIndex = Math.floor(Math.random() * availableQuotes.length);
      selectedQuote = availableQuotes[fallbackIndex] ?? selectedQuote;
    }

    this.lastFeaturedQuoteId = selectedQuote?.id ?? null;
    return selectedQuote;
  }

  async addQuote(quoteData: Pick<Quote, 'text' | 'author'>): Promise<void> {
    await this.initialize();

    const nextQuote: Quote = {
      id: this.generateQuoteId(),
      text: quoteData.text.trim(),
      author: quoteData.author.trim(),
      createdAt: new Date().toISOString(),
    };

    const nextQuotes = [nextQuote, ...this.snapshot];
    await this.storageAdapter.saveAll(nextQuotes);
    this.quotesSubject.next(nextQuotes);
  }

  async deleteQuote(quoteId: string): Promise<void> {
    await this.initialize();

    const nextQuotes = this.snapshot.filter((quote) => quote.id !== quoteId);
    await this.storageAdapter.saveAll(nextQuotes);
    this.quotesSubject.next(nextQuotes);
  }

  private async resolveAdapter(): Promise<QuotesStorageAdapter> {
    const sqliteAdapter = new SqliteQuotesAdapter(this.sqliteService);

    try {
      if (await this.sqliteService.initialize()) {
        return sqliteAdapter;
      }
    } catch {
      // Fall back to Preferences when the SQLite bridge is not available.
    }

    return this.preferencesAdapter;
  }

  private async loadFallbackQuotes(): Promise<FallbackLoadResult> {
    const existingFallbackQuotes = await this.preferencesAdapter.load();

    if (existingFallbackQuotes.length) {
      return {
        quotes: existingFallbackQuotes,
        migratedFromLegacyLocalStorage: false,
      };
    }

    const legacyLocalStorageQuotes = this.loadLegacyLocalStorageQuotes();

    if (legacyLocalStorageQuotes.length) {
      return {
        quotes: legacyLocalStorageQuotes,
        migratedFromLegacyLocalStorage: true,
      };
    }

    return {
      quotes: this.buildSeedQuotes(),
      migratedFromLegacyLocalStorage: false,
    };
  }

  private loadLegacyLocalStorageQuotes(): Quote[] {
    const storedValue = localStorage.getItem(LEGACY_QUOTES_LOCAL_STORAGE_KEY);

    if (!storedValue) {
      return [];
    }

    try {
      return JSON.parse(storedValue) as Quote[];
    } catch {
      return [];
    }
  }

  private clearLegacyLocalStorageQuotes(): void {
    localStorage.removeItem(LEGACY_QUOTES_LOCAL_STORAGE_KEY);
  }

  private buildSeedQuotes(): Quote[] {
    return [
      {
        id: 'seed-ralph-waldo-emerson',
        text: 'El éxito consiste en obtener lo que se desea. La felicidad en disfrutar lo que se obtiene.',
        author: 'Ralph Waldo Emerson',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'seed-thomas-edison',
        text: 'Las personas no son recordadas por el número de veces que fracasan, sino por el número de veces que tienen éxito.',
        author: 'Thomas Edison',
        createdAt: '2026-01-02T00:00:00.000Z',
      },
      {
        id: 'seed-seneca',
        text: 'Ningún viento es bueno para el barco que no sabe adónde va.',
        author: 'Séneca',
        createdAt: '2026-01-03T00:00:00.000Z',
      },
    ];
  }

  private generateQuoteId(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      return crypto.randomUUID();
    }

    return `quote-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  }
}
