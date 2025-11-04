import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PatientCardComponent } from './mhc/patient-card.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, PatientCardComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('proyecto');

  // Handlers de demostración para el componente MHC
  onOpened(episodeId: string) {
    console.log('[openedEpisode]', episodeId);
  }
  onSaved(patient: unknown) {
    console.log('[saved]', patient);
  }
  onError(err: Error) {
    console.error('[error]', err);
  }
}
