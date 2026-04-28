import { Component, EventEmitter, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-quote-form',
  templateUrl: './quote-form.component.html',
  styleUrls: ['./quote-form.component.scss'],
  standalone: false,
})
export class QuoteFormComponent {
  @Output() quoteSubmitted = new EventEmitter<{ text: string; author: string }>();

  readonly quoteForm = this.formBuilder.nonNullable.group({
    text: ['', [Validators.required, Validators.minLength(5)]],
    author: ['', [Validators.required, Validators.minLength(2)]],
  });

  constructor(private readonly formBuilder: FormBuilder) {}

  submit(): void {
    if (this.quoteForm.invalid) {
      this.quoteForm.markAllAsTouched();
      return;
    }

    this.quoteSubmitted.emit(this.quoteForm.getRawValue());
    this.quoteForm.reset({ text: '', author: '' });
    this.quoteForm.markAsPristine();
    this.quoteForm.markAsUntouched();
  }
}
