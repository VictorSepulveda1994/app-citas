import { Component } from '@angular/core';

import { Quote } from '../models/quote.model';
import { AppSettings } from '../models/app-settings.model';
import { QuotesService } from '../services/quotes.service';
import { SettingsService } from '../services/settings.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {
  featuredQuote: Quote | null = null;
  settings: AppSettings = this.settingsService.snapshot;

  constructor(
    private readonly quotesService: QuotesService,
    private readonly settingsService: SettingsService,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    await Promise.all([
      this.quotesService.initialize(),
      this.settingsService.initialize(),
    ]);

    this.refreshView();
  }

  async onDeleteFromHome(quoteId: string): Promise<void> {
    await this.quotesService.deleteQuote(quoteId);
    this.refreshView();
  }

  private refreshView(): void {
    this.settings = this.settingsService.snapshot;
    this.featuredQuote = this.quotesService.getFeaturedQuote();
  }
}
