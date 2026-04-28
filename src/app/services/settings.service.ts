import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Preferences } from '@capacitor/preferences';

import { AppSettings, DEFAULT_APP_SETTINGS } from '../models/app-settings.model';

const SETTINGS_KEY = 'app-frases-settings';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private readonly settingsSubject = new BehaviorSubject<AppSettings>(DEFAULT_APP_SETTINGS);
  private initialized = false;

  readonly settings$ = this.settingsSubject.asObservable();

  get snapshot(): AppSettings {
    return this.settingsSubject.value;
  }

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    const storedValue = await Preferences.get({ key: SETTINGS_KEY });

    if (storedValue.value) {
      try {
        const parsedSettings = JSON.parse(storedValue.value) as Partial<AppSettings>;

        this.settingsSubject.next({
          ...DEFAULT_APP_SETTINGS,
          ...parsedSettings,
        });
      } catch {
        this.settingsSubject.next(DEFAULT_APP_SETTINGS);
      }
    }

    this.initialized = true;
  }

  async update(settingsPatch: Partial<AppSettings>): Promise<void> {
    await this.initialize();

    const nextSettings: AppSettings = {
      ...this.snapshot,
      ...settingsPatch,
    };

    await Preferences.set({
      key: SETTINGS_KEY,
      value: JSON.stringify(nextSettings),
    });

    this.settingsSubject.next(nextSettings);
  }
}
