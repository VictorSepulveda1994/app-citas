import { Component, EventEmitter, Input, Output } from '@angular/core';

import { Quote } from '../../models/quote.model';

@Component({
  selector: 'app-quote-card',
  templateUrl: './quote-card.component.html',
  styleUrls: ['./quote-card.component.scss'],
  standalone: false,
})
export class QuoteCardComponent {
  @Input({ required: true }) quote!: Quote;
  @Input() showDeleteAction = false;
  @Output() deleteQuote = new EventEmitter<string>();

  requestDelete(): void {
    this.deleteQuote.emit(this.quote.id);
  }
}
