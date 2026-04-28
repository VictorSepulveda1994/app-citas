import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

import { QuotesManagementPageRoutingModule } from './quotes-management-routing.module';
import { QuotesManagementPage } from './quotes-management.page';
import { SharedComponentsModule } from '../shared/shared-components.module';

@NgModule({
  imports: [CommonModule, IonicModule, QuotesManagementPageRoutingModule, SharedComponentsModule],
  declarations: [QuotesManagementPage],
})
export class QuotesManagementPageModule {}
