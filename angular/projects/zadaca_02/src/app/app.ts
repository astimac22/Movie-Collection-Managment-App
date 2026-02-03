import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { KorisniciService } from './servisi/korisnici';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('zadaca_02');

  korisniciService = inject(KorisniciService);

  ngOnInit() {
    this.korisniciService.ucitajSesiju();
  }
}
