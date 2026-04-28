import { Component } from '@angular/core';

import { AppSettings } from '../models/app-settings.model';
import { SettingsService } from '../services/settings.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: false,
})
export class SettingsPage {
  settings: AppSettings = this.settingsService.snapshot;

  constructor(private readonly settingsService: SettingsService) {}

  async ionViewWillEnter(): Promise<void> {
    await this.settingsService.initialize();
    this.settings = this.settingsService.snapshot;
  }

  async onHomeDeleteToggle(checked: boolean): Promise<void> {
    await this.settingsService.update({ allowDeleteOnHome: checked });
    this.settings = this.settingsService.snapshot;
  }
}
