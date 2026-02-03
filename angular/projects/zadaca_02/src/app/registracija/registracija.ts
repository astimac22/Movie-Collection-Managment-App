import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { KorisniciService } from '../servisi/korisnici';

@Component({
  selector: 'app-registracija',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './registracija.html',
  styleUrl: './registracija.scss',
})
export class Registracija {
  ime = '';
  prezime = '';
  lozinka = '';
  email = '';
  korime = '';
  poruka = '';

  constructor(private korisniciService: KorisniciService, private router: Router) {}

  registriraj() {
    this.poruka = '';

    const greske: string[] = [];

    if (!this.ime.trim()) greske.push('Ime je obavezno.');
    if (!this.prezime.trim()) greske.push('Prezime je obavezno.');
    if (!this.lozinka) greske.push('Lozinka je obavezna.');
    if (this.lozinka.length < 3) greske.push('Lozinka mora imati barem 3 znaka.');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!this.email.trim()) {
      greske.push('Email je obavezan.');
    } else if (!emailRegex.test(this.email)) {
      greske.push('Email nije ispravan.');
    }

    if (!this.korime.trim()) greske.push('Korisničko ime je obavezno.');

    if (greske.length > 0) {
      this.poruka = greske.join('<br>');
      return;
    }

    this.korisniciService
      .registracija({
        ime: this.ime,
        prezime: this.prezime,
        lozinka: this.lozinka,
        email: this.email,
        korime: this.korime,
      })
      .subscribe({
        next: () => this.router.navigate(['/prijava']),
        error: (err) =>
          (this.poruka = err?.error?.greska ?? 'Došlo je do greške pri registraciji.'),
      });
  }
}
