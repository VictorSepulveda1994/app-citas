import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { QuoteCardComponent } from '../components/quote-card/quote-card.component';
import { QuoteFormComponent } from '../components/quote-form/quote-form.component';
import { QuoteListItemComponent } from '../components/quote-list-item/quote-list-item.component';
import { SettingsToggleComponent } from '../components/settings-toggle/settings-toggle.component';

@NgModule({
  declarations: [
    QuoteCardComponent,
    QuoteFormComponent,
    QuoteListItemComponent,
    SettingsToggleComponent,
  ],
  imports: [CommonModule, IonicModule, ReactiveFormsModule],
  exports: [
    QuoteCardComponent,
    QuoteFormComponent,
    QuoteListItemComponent,
    SettingsToggleComponent,
  ],
})
export class SharedComponentsModule {}
