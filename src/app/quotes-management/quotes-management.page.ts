import { Component } from '@angular/core';

import { Quote } from '../models/quote.model';
import { QuotesService } from '../services/quotes.service';

@Component({
  selector: 'app-quotes-management',
  templateUrl: './quotes-management.page.html',
  styleUrls: ['./quotes-management.page.scss'],
  standalone: false,
})
export class QuotesManagementPage {
  quotes: Quote[] = [];

  constructor(private readonly quotesService: QuotesService) {}

  async ionViewWillEnter(): Promise<void> {
    await this.quotesService.initialize();
    await this.refreshQuotes();
  }

  async onQuoteSubmitted(quoteData: { text: string; author: string }): Promise<void> {
    await this.quotesService.addQuote(quoteData);
    await this.refreshQuotes();
  }

  async onRemoveQuote(quoteId: string): Promise<void> {
    await this.quotesService.deleteQuote(quoteId);
    await this.refreshQuotes();
  }

  private async refreshQuotes(): Promise<void> {
    this.quotes = await this.quotesService.refresh();
  }
}
