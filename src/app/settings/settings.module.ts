import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

import { SettingsPageRoutingModule } from './settings-routing.module';
import { SettingsPage } from './settings.page';
import { SharedComponentsModule } from '../shared/shared-components.module';

@NgModule({
  imports: [CommonModule, IonicModule, SettingsPageRoutingModule, SharedComponentsModule],
  declarations: [SettingsPage],
})
export class SettingsPageModule {}
