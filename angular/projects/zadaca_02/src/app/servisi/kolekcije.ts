import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class KolekcijeService {
  private baseUrl = 'http://localhost:12222';
  kolekcije: any[] = [];
  kolekcijePromjena = signal(0);

  private api = 'http://localhost:12222/api';

  readonly sadrzaji = signal<any[]>([]);
  readonly poruka = signal<string>('');
  readonly prijavljen = signal<boolean>(false);

  constructor(private http: HttpClient) {}

  async load(): Promise<void> {
    const odgovor = await fetch(this.baseUrl + '/api/kolekcije/javne');

    if (odgovor.status === 200) {
      const podaci = await odgovor.json();

      this.kolekcije = podaci.map((k: any) => ({
        ...k,
        putanja_istaknute_slike: k.putanja_istaknute_slike
          ? this.baseUrl + k.putanja_istaknute_slike
          : null,
      }));
    }
  }

  async ucitajSesiju(): Promise<void> {
    const res = await fetch(this.api + '/sesija', {
      credentials: 'include',
    });

    if (res.ok) {
      const data = await res.json();
      this.prijavljen.set(!!data.prijavljen);
    } else {
      this.prijavljen.set(false);
    }
  }

  async pretraziJavne(naziv: string): Promise<void> {
    if (naziv.length < 3) {
      await this.load();
      return;
    }

    const res = await fetch(this.api + '/kolekcije/pretraga/' + encodeURIComponent(naziv), {
      credentials: 'include',
    });

    if (res.ok) {
      const podaci = await res.json();

      this.kolekcije = podaci.map((k: any) => ({
        ...k,
        putanja_istaknute_slike: k.putanja_istaknute_slike
          ? this.baseUrl + k.putanja_istaknute_slike
          : null,
      }));
    }
  }

  mojeKolekcije() {
    return this.http.get<any[]>(this.baseUrl + '/api/kolekcije/moje');
  }

  dodajTmdbSadrzaj(kolekcijaId: string, tijelo: any) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    return this.http.post(
      this.baseUrl + '/api/kolekcije/' + kolekcijaId + '/sadrzaj/tmdb',
      tijelo,
      {
        headers,
      }
    );
  }

  ucitajSadrzaj(kolekcijaId: number) {
    this.http
      .get<any[]>(`${this.api}/kolekcije/${kolekcijaId}/sadrzaj`, { withCredentials: true })
      .subscribe({
        next: (res) => {
          this.sadrzaji.set(res);
          this.poruka.set('');
        },
        error: () => {
          this.poruka.set('Greška u dohvatu sadržaja.');
        },
      });
  }

  obrisiSadrzaj(kolekcijaId: number, sadrzajId: number) {
    this.http.delete(`${this.api}/kolekcije/${kolekcijaId}/sadrzaj/${sadrzajId}`).subscribe({
      next: () => {
        this.poruka.set('Sadržaj obrisan.');
        this.ucitajSadrzaj(kolekcijaId);
      },
      error: () => {
        this.poruka.set('Greška pri brisanju sadržaja.');
      },
    });
  }

  uploadSadrzajUKolekciju(kolekcijaId: number, formData: FormData) {
    return this.http.post(`${this.api}/kolekcije/${kolekcijaId}/sadrzaj/upload`, formData);
  }
}
