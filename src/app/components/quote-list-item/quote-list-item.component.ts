import { Component, EventEmitter, Input, Output } from '@angular/core';

import { Quote } from '../../models/quote.model';

@Component({
  selector: 'app-quote-list-item',
  templateUrl: './quote-list-item.component.html',
  styleUrls: ['./quote-list-item.component.scss'],
  standalone: false,
})
export class QuoteListItemComponent {
  @Input({ required: true }) quote!: Quote;
  @Output() remove = new EventEmitter<string>();

  removeQuote(): void {
    this.remove.emit(this.quote.id);
  }
}
