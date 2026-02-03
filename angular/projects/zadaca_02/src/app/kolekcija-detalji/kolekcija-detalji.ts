import { Component, effect, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { KolekcijeService } from '../servisi/kolekcije';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';

@Component({
  selector: 'app-kolekcija-detalji',
  imports: [],
  templateUrl: './kolekcija-detalji.html',
  styleUrl: './kolekcija-detalji.scss',
})
export class KolekcijaDetalji {
  private route = inject(ActivatedRoute);
  private location = inject(Location);
  private kolekcijeService = inject(KolekcijeService);
  private http = inject(HttpClient);

  readonly kolekcijaId = signal<number | null>(null);
  readonly korisnik = signal<any | null>(null);

  readonly sadrzaji = this.kolekcijeService.sadrzaji;
  readonly poruka = this.kolekcijeService.poruka;

  constructor() {
    effect(() => {
      const id = Number(this.route.snapshot.paramMap.get('id'));
      if (!id) return;

      this.kolekcijaId.set(id);
      this.ucitajKorisnika();
      this.kolekcijeService.ucitajSadrzaj(id);
    });
  }

  ucitajKorisnika() {
    this.http
      .get<any>('http://localhost:12222/api/sesija', {
        withCredentials: true,
      })
      .subscribe({
        next: (res) => this.korisnik.set(res),
        error: () => this.korisnik.set(null),
      });
  }

  natrag() {
    this.location.back();
  }

  obrisi(sadrzajId: number) {
    if (this.kolekcijaId()) {
      this.kolekcijeService.obrisiSadrzaj(this.kolekcijaId()!, sadrzajId);
    }
  }

  jeAutor(autorId: any): boolean {
    //console.log('autor_id:', autorId, 'korisnik:', this.korisnik());
    const k = this.korisnik();
    if (!k || autorId == null) return false;

    return Number(k.korisnik_id) === Number(autorId);
  }
}
