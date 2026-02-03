import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { KorisniciService } from '../servisi/korisnici';

@Component({
  selector: 'app-prijava',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './prijava.html',
  styleUrl: './prijava.scss',
})
export class Prijava {
  korime = '';
  lozinka = '';
  poruka = '';

  constructor(private korisniciService: KorisniciService, private router: Router) {}

  prijaviSe() {
    this.poruka = '';

    if (!this.korime.trim() || !this.lozinka) {
      this.poruka = 'Korisničko ime i lozinka su obavezni.';
      return;
    }

    this.korisniciService.prijava(this.korime, this.lozinka).subscribe({
      next: () => {
        this.korisniciService.ucitajSesiju();
        this.router.navigate(['/']);
      },
      error: (err) => (this.poruka = err?.error?.greska ?? 'Neispravni podaci za prijavu.'),
    });
  }
}
