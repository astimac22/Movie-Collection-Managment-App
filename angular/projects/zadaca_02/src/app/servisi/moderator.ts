import { Injectable, signal } from '@angular/core';

export interface KolekcijaI {
  kolekcija_id: number;
  naziv_kolekcije: string;
  opis: string;
  javna: number;
  broj_korisnika?: number | null;
}

export interface KorisnikI {
  korisnik_id?: number;
  id?: number;
  korime: string;
  email: string;
}

@Injectable({
  providedIn: 'root',
})
export class ModeratorService {
  private readonly baseUrl = 'http://localhost:12222';
  private readonly api = this.baseUrl + '/api';

  readonly kolekcije = signal<KolekcijaI[]>([]);
  readonly korisniciKolekcije = signal<KorisnikI[]>([]);

  async dohvatiModeratoroveKolekcije(): Promise<void> {
    const r = await fetch(this.api + '/kolekcije/moderatorove', {
      credentials: 'include',
    });
    if (!r.ok) throw new Error('Ne mogu dohvatiti moderatorove kolekcije');
    const data = (await r.json()) as KolekcijaI[];
    this.kolekcije.set(data);
  }

  async kreirajKolekciju(tijelo: {
    naziv_kolekcije: string;
    opis: string;
    javna: number;
  }): Promise<void> {
    const r = await fetch(this.api + '/kolekcije', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tijelo),
      credentials: 'include',
    });
    if (!r.ok) throw new Error('Greška pri kreiranju kolekcije');
  }

  async azurirajKolekciju(
    id: number,
    tijelo: { naziv_kolekcije: string; opis: string; javna: number }
  ): Promise<void> {
    const r = await fetch(this.api + '/kolekcije/' + id, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tijelo),
      credentials: 'include',
    });
    if (!r.ok) throw new Error('Greška pri ažuriranju kolekcije');
  }

  async obrisiKolekciju(id: number): Promise<void> {
    const r = await fetch(this.api + '/kolekcije/' + id, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (!r.ok) throw new Error('Greška pri brisanju kolekcije');
  }

  async dohvatiKorisnikeKolekcije(kolekcijaId: number): Promise<void> {
    const r = await fetch(this.api + '/kolekcije/' + kolekcijaId + '/korisnici', {
      credentials: 'include',
    });
    if (!r.ok) throw new Error('Greška pri dohvaćanju korisnika kolekcije');
    const data = (await r.json()) as KorisnikI[];
    this.korisniciKolekcije.set(data);
  }

  async dohvatiKorisnikaPoKorimeIliEmail(korimeIliEmail: string): Promise<KorisnikI> {
    const r = await fetch(this.api + '/korisnici/' + encodeURIComponent(korimeIliEmail), {
      credentials: 'include',
    });
    if (!r.ok) throw new Error('Korisnik ne postoji');
    return (await r.json()) as KorisnikI;
  }

  async dodajKorisnikaUKolekciju(kolekcijaId: number, korisnikId: number): Promise<void> {
    const r = await fetch(this.api + '/kolekcije/' + kolekcijaId + '/korisnici/' + korisnikId, {
      method: 'POST',
      credentials: 'include',
    });
    if (!r.ok) throw new Error('Greška pri dodavanju korisnika u kolekciju');
  }

  async ukloniKorisnikaIzKolekcije(kolekcijaId: number, korisnikId: number): Promise<void> {
    const r = await fetch(this.api + '/kolekcije/' + kolekcijaId + '/korisnici/' + korisnikId, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (!r.ok) throw new Error('Greška pri uklanjanju korisnika iz kolekcije');
  }
}
