import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-settings-toggle',
  templateUrl: './settings-toggle.component.html',
  styleUrls: ['./settings-toggle.component.scss'],
  standalone: false,
})
export class SettingsToggleComponent {
  @Input({ required: true }) label = '';
  @Input() checked = false;
  @Output() checkedChange = new EventEmitter<boolean>();

  onToggleChange(event: CustomEvent<{ checked: boolean }>): void {
    this.checkedChange.emit(event.detail.checked);
  }
}
