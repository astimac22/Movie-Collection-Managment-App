import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class KorisniciService {
  private readonly url = 'http://localhost:12222';
  readonly prijavljen = signal(false);
  readonly moderator = signal(false);
  router = inject(Router);

  constructor(private http: HttpClient) {}

  registracija(tijelo: {
    ime: string;
    prezime: string;
    lozinka: string;
    email: string;
    korime: string;
  }) {
    return this.http.post(this.url + '/api/korisnici', tijelo, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
    });
  }

  ucitajSesiju() {
    this.http.get<any>(this.url + '/api/sesija', { withCredentials: true }).subscribe((data) => {
      this.prijavljen.set(!!data?.prijavljen);
      this.moderator.set(data?.uloga_id === 3);
    });
  }

  prijava(korime: string, lozinka: string) {
    return this.http.post(
      this.url + '/api/korisnici/' + korime + '/prijava',
      { lozinka },
      { withCredentials: true }
    );
  }

  odjava() {
    return this.http
      .post(this.url + '/api/korisnici/odjava', {}, { withCredentials: true })
      .subscribe(() => {
        this.ucitajSesiju();
        this.router.navigate(['/']);
      });
  }
}
